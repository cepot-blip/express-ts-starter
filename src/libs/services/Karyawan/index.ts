import { Prisma } from "@prisma/client";
import { KaryawanModels } from "@/models/Models";
import { hashPassword } from "@/utils/hasher";
import NotFoundError from "@/utils/exceptions/NotFoundError";
import InvariantError from "@/utils/exceptions/InvariantError";

type KaryawanModel = typeof KaryawanModels;

interface GetAllParams {
  page: number;
  limit: number;
  search?: string;
  departemen?: string;
}

interface UpdateKaryawanPayload {
  nama?: string;
  email?: string;
  password?: string;
  jabatan?: string;
  departemen?: string;
  role?: "ADMIN" | "KARYAWAN";
}

class KaryawanService {
  constructor(private model: KaryawanModel) {}

  async getAll(params: GetAllParams) {
    const { page, limit, search, departemen } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.KaryawanWhereInput = {
      deleted_at: null,
      ...(departemen ? { departemen } : {}),
      ...(search
        ? {
            OR: [
              { nama: { contains: search } },
              { nipeg: { contains: search } },
            ],
          }
        : {}),
    };

    const [total, karyawanList] = await Promise.all([
      this.model.count({ where }),
      this.model.findMany({
        where,
        select: {
          id: true,
          nipeg: true,
          nama: true,
          email: true,
          role: true,
          jabatan: true,
          departemen: true,
          created_at: true,
          updated_at: true,
        },
        skip,
        take: limit,
        orderBy: { created_at: "desc" },
      }),
    ]);

    return {
      data: karyawanList,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getById(id: number) {
    const karyawan = await this.model.findFirst({
      where: { id, deleted_at: null },
      select: {
        id: true,
        nipeg: true,
        nama: true,
        email: true,
        role: true,
        jabatan: true,
        departemen: true,
        created_at: true,
        updated_at: true,
      },
    });

    if (!karyawan) {
      throw new NotFoundError(`Karyawan with id ${id} not found`);
    }

    return karyawan;
  }

  async updateKaryawan(id: number, payload: UpdateKaryawanPayload) {
    const karyawan = await this.model.findFirst({
      where: { id, deleted_at: null },
    });

    if (!karyawan) {
      throw new NotFoundError(`Karyawan with id ${id} not found`);
    }

    if (payload.email && payload.email !== karyawan.email) {
      const existing = await this.model.findUnique({
        where: { email: payload.email },
      });
      if (existing) {
        throw new InvariantError("Email is already in use");
      }
    }

    const updateData: Prisma.KaryawanUpdateInput = {};
    if (payload.nama) updateData.nama = payload.nama;
    if (payload.email) updateData.email = payload.email;
    if (payload.password)
      updateData.password = await hashPassword(payload.password);
    if (payload.jabatan !== undefined) updateData.jabatan = payload.jabatan;
    if (payload.departemen !== undefined)
      updateData.departemen = payload.departemen;
    if (payload.role) updateData.role = payload.role;

    const updated = await this.model.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        nipeg: true,
        nama: true,
        email: true,
        role: true,
        jabatan: true,
        departemen: true,
        updated_at: true,
      },
    });

    return updated;
  }

  async softDelete(id: number) {
    const karyawan = await this.model.findFirst({
      where: { id, deleted_at: null },
    });

    if (!karyawan) {
      throw new NotFoundError(`Karyawan with id ${id} not found`);
    }

    await this.model.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }
}

export default new KaryawanService(KaryawanModels);
export { KaryawanService };
