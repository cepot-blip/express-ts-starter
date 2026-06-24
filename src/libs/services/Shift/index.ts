import { Prisma } from "@prisma/client";
import { ShiftModels } from "@/models/Models";
import NotFoundError from "@/utils/exceptions/NotFoundError";
import InvariantError from "@/utils/exceptions/InvariantError";

type ShiftModel = typeof ShiftModels;

interface CreateShiftPayload {
  nama: string;
  jam_masuk: string;
  jam_keluar: string;
  toleransi?: number;
}

interface UpdateShiftPayload {
  nama?: string;
  jam_masuk?: string;
  jam_keluar?: string;
  toleransi?: number;
}

class ShiftService {
  constructor(private model: ShiftModel) {}

  async getAll() {
    return this.model.findMany({
      orderBy: { jam_masuk: "asc" },
    });
  }

  async getById(id: number) {
    const shift = await this.model.findUnique({ where: { id } });

    if (!shift) {
      throw new NotFoundError(`Shift with id ${id} not found`);
    }

    return shift;
  }

  async create(payload: CreateShiftPayload) {
    const { nama, jam_masuk, jam_keluar, toleransi } = payload;

    const existing = await this.model.findUnique({ where: { nama } });
    if (existing) {
      throw new InvariantError("Shift name already exists");
    }

    return this.model.create({
      data: { nama, jam_masuk, jam_keluar, toleransi: toleransi ?? 15 },
    });
  }

  async update(id: number, payload: UpdateShiftPayload) {
    const shift = await this.model.findUnique({ where: { id } });

    if (!shift) {
      throw new NotFoundError(`Shift with id ${id} not found`);
    }

    if (payload.nama && payload.nama !== shift.nama) {
      const existing = await this.model.findUnique({
        where: { nama: payload.nama },
      });
      if (existing) {
        throw new InvariantError("Shift name already exists");
      }
    }

    const updateData: Prisma.ShiftUpdateInput = {};
    if (payload.nama) updateData.nama = payload.nama;
    if (payload.jam_masuk) updateData.jam_masuk = payload.jam_masuk;
    if (payload.jam_keluar) updateData.jam_keluar = payload.jam_keluar;
    if (payload.toleransi !== undefined) updateData.toleransi = payload.toleransi;

    return this.model.update({ where: { id }, data: updateData });
  }

  async delete(id: number) {
    const shift = await this.model.findUnique({ where: { id } });

    if (!shift) {
      throw new NotFoundError(`Shift with id ${id} not found`);
    }

    await this.model.delete({ where: { id } });
  }
}

export default new ShiftService(ShiftModels);
export { ShiftService };
