import { Prisma, StatusAbsensi } from "@prisma/client";
import { AbsensiModels, ShiftModels } from "@/models/Models";
import NotFoundError from "@/utils/exceptions/NotFoundError";
import InvariantError from "@/utils/exceptions/InvariantError";

function getTodayDateStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getCurrentTimeStr(): string {
  const d = new Date();
  const h = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${min}`;
}

type AbsensiModel = typeof AbsensiModels;
type ShiftModel = typeof ShiftModels;

interface GetAbsensiParams {
  page?: number;
  limit?: number;
  tanggal?: string;
  bulan?: number;
  tahun?: number;
  karyawan_id?: number;
  status?: StatusAbsensi;
  isAdmin: boolean;
  currentUserId: number;
}

interface ClockInPayload {
  shift_id: number;
  karyawan_id: number;
}

interface ClockOutPayload {
  karyawan_id: number;
}

interface UpdateAbsensiPayload {
  status?: StatusAbsensi;
  keterangan?: string;
}

interface RekapParams {
  bulan: number;
  tahun: number;
  karyawan_id?: number;
  isAdmin: boolean;
  currentUserId: number;
}

class AbsensiService {
  constructor(
    private model: AbsensiModel,
    private shiftModel: ShiftModel
  ) {}

  async getAll(params: GetAbsensiParams) {
    const {
      page = 1,
      limit = 10,
      tanggal,
      bulan,
      tahun,
      karyawan_id,
      status,
      isAdmin,
      currentUserId,
    } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.AbsensiWhereInput = {};

    if (!isAdmin) {
      where.karyawan_id = currentUserId;
    } else if (karyawan_id) {
      where.karyawan_id = karyawan_id;
    }

    if (tanggal) {
      where.tanggal = new Date(tanggal);
    } else if (bulan && tahun) {
      const startDate = new Date(tahun, bulan - 1, 1);
      const endDate = new Date(tahun, bulan, 0);
      where.tanggal = { gte: startDate, lte: endDate };
    } else if (tahun) {
      const startDate = new Date(tahun, 0, 1);
      const endDate = new Date(tahun, 11, 31);
      where.tanggal = { gte: startDate, lte: endDate };
    }

    if (status) {
      where.status = status;
    }

    const [total, absensiList] = await Promise.all([
      this.model.count({ where }),
      this.model.findMany({
        where,
        include: {
          karyawan: {
            select: { id: true, nipeg: true, nama: true, departemen: true },
          },
          shift: { select: { id: true, nama: true, jam_masuk: true, jam_keluar: true } },
        },
        skip,
        take: limit,
        orderBy: { tanggal: "desc" },
      }),
    ]);

    return {
      data: absensiList,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getById(id: number) {
    const absensi = await this.model.findUnique({
      where: { id },
      include: {
        karyawan: {
          select: { id: true, nipeg: true, nama: true, departemen: true },
        },
        shift: { select: { id: true, nama: true, jam_masuk: true, jam_keluar: true } },
      },
    });

    if (!absensi) {
      throw new NotFoundError(`Absensi with id ${id} not found`);
    }

    return absensi;
  }

  async clockIn(payload: ClockInPayload) {
    const { shift_id, karyawan_id } = payload;

    const todayStr = getTodayDateStr();
    const today = new Date(todayStr);

    const existing = await this.model.findUnique({
      where: { karyawan_id_tanggal: { karyawan_id, tanggal: today } },
    });

    if (existing) {
      throw new InvariantError("Karyawan sudah melakukan clock-in hari ini");
    }

    const shift = await this.shiftModel.findUnique({ where: { id: shift_id } });
    if (!shift) {
      throw new NotFoundError(`Shift with id ${shift_id} not found`);
    }

    const currentTime = getCurrentTimeStr();

    const [shiftHour, shiftMin] = shift.jam_masuk.split(":").map(Number);
    const batasMin = shiftMin + shift.toleransi;
    const batasStr = `${String(shiftHour).padStart(2, "0")}:${String(batasMin).padStart(2, "0")}`;
    const status: StatusAbsensi = currentTime > batasStr ? "TERLAMBAT" : "HADIR";

    return this.model.create({
      data: {
        karyawan_id,
        shift_id,
        tanggal: today,
        jam_masuk: currentTime,
        status,
      },
      include: {
        karyawan: {
          select: { id: true, nipeg: true, nama: true },
        },
        shift: { select: { id: true, nama: true } },
      },
    });
  }

  async clockOut(payload: ClockOutPayload) {
    const { karyawan_id } = payload;

    const todayStr = getTodayDateStr();
    const today = new Date(todayStr);

    const absensi = await this.model.findUnique({
      where: { karyawan_id_tanggal: { karyawan_id, tanggal: today } },
    });

    if (!absensi) {
      throw new InvariantError("Karyawan belum melakukan clock-in hari ini");
    }

    if (absensi.jam_keluar) {
      throw new InvariantError("Karyawan sudah melakukan clock-out hari ini");
    }

    const currentTime = getCurrentTimeStr();

    return this.model.update({
      where: { id: absensi.id },
      data: { jam_keluar: currentTime },
      include: {
        karyawan: { select: { id: true, nipeg: true, nama: true } },
        shift: { select: { id: true, nama: true } },
      },
    });
  }

  async updateAbsensi(id: number, payload: UpdateAbsensiPayload) {
    const absensi = await this.model.findUnique({ where: { id } });

    if (!absensi) {
      throw new NotFoundError(`Absensi with id ${id} not found`);
    }

    const updateData: Prisma.AbsensiUpdateInput = {};
    if (payload.status) updateData.status = payload.status;
    if (payload.keterangan !== undefined)
      updateData.keterangan = payload.keterangan;

    return this.model.update({
      where: { id },
      data: updateData,
      include: {
        karyawan: { select: { id: true, nipeg: true, nama: true } },
        shift: { select: { id: true, nama: true } },
      },
    });
  }

  async rekapBulanan(params: RekapParams) {
    const { bulan, tahun, karyawan_id, isAdmin, currentUserId } = params;

    const startDate = new Date(tahun, bulan - 1, 1);
    const endDate = new Date(tahun, bulan, 0);

    const where: Prisma.AbsensiWhereInput = {
      tanggal: { gte: startDate, lte: endDate },
    };

    if (!isAdmin) {
      where.karyawan_id = currentUserId;
    } else if (karyawan_id) {
      where.karyawan_id = karyawan_id;
    }

    const detail = await this.model.findMany({
      where,
      include: {
        karyawan: { select: { id: true, nipeg: true, nama: true } },
        shift: { select: { id: true, nama: true } },
      },
      orderBy: { tanggal: "asc" },
    });

    const summary = {
      total_hadir: detail.filter((a) => a.status === "HADIR").length,
      total_terlambat: detail.filter((a) => a.status === "TERLAMBAT").length,
      total_izin: detail.filter((a) => a.status === "IZIN").length,
      total_sakit: detail.filter((a) => a.status === "SAKIT").length,
      total_absen: detail.filter((a) => a.status === "ABSEN").length,
      detail,
    };

    return summary;
  }
}

export default new AbsensiService(AbsensiModels, ShiftModels);
export { AbsensiService };
