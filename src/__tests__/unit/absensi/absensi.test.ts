import "../../setup";
import { mockDeep, mockReset } from "jest-mock-extended";
import { PrismaClient } from "@prisma/client";
import { AbsensiService } from "@/libs/services/Absensi";
import { mockAbsensiHadir, mockAbsensiList } from "../../mocks/absensi.mock";
import { mockShiftPagi } from "../../mocks/shift.mock";
import { mockKaryawan1 } from "../../mocks/karyawan.mock";

const prismaMock = mockDeep<PrismaClient>();

beforeEach(() => {
  mockReset(prismaMock);
});

describe("AbsensiService", () => {
  const absensiService = new AbsensiService(
    prismaMock.absensi,
    prismaMock.shift
  );

  describe("getAll", () => {
    it("should return all absensi for admin", async () => {
      prismaMock.absensi.count.mockResolvedValue(2);
      prismaMock.absensi.findMany.mockResolvedValue(mockAbsensiList as never);

      const result = await absensiService.getAll({
        isAdmin: true,
        currentUserId: 1,
        page: 1,
        limit: 10,
      });

      expect(result.data).toHaveLength(2);
      expect(result.pagination.total).toBe(2);
    });

    it("should filter by karyawan_id for non-admin", async () => {
      prismaMock.absensi.count.mockResolvedValue(1);
      prismaMock.absensi.findMany.mockResolvedValue([mockAbsensiHadir] as never);

      const result = await absensiService.getAll({
        isAdmin: false,
        currentUserId: mockKaryawan1.id,
        page: 1,
        limit: 10,
      });

      expect(result.data).toHaveLength(1);
      expect(prismaMock.absensi.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ karyawan_id: mockKaryawan1.id }),
        })
      );
    });

    it("should filter by status", async () => {
      prismaMock.absensi.count.mockResolvedValue(1);
      prismaMock.absensi.findMany.mockResolvedValue([mockAbsensiHadir] as never);

      await absensiService.getAll({
        isAdmin: true,
        currentUserId: 1,
        status: "HADIR",
        page: 1,
        limit: 10,
      });

      expect(prismaMock.absensi.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ status: "HADIR" }),
        })
      );
    });
  });

  describe("getById", () => {
    it("should return absensi by id", async () => {
      prismaMock.absensi.findUnique.mockResolvedValue(mockAbsensiHadir as never);

      const result = await absensiService.getById(mockAbsensiHadir.id);

      expect(result.id).toBe(mockAbsensiHadir.id);
      expect(prismaMock.absensi.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: mockAbsensiHadir.id } })
      );
    });

    it("should throw NotFoundError when absensi does not exist", async () => {
      prismaMock.absensi.findUnique.mockResolvedValue(null);

      await expect(absensiService.getById(9999)).rejects.toMatchObject({
        name: "NotFoundError",
        statusCode: 404,
      });
    });
  });

  describe("clockIn", () => {
    it("should successfully clock in", async () => {
      prismaMock.absensi.findUnique.mockResolvedValue(null); // no existing
      prismaMock.shift.findUnique.mockResolvedValue(mockShiftPagi);
      prismaMock.absensi.create.mockResolvedValue({
        ...mockAbsensiHadir,
        karyawan: {
          id: mockKaryawan1.id,
          nipeg: mockKaryawan1.nipeg,
          nama: mockKaryawan1.nama,
        },
        shift: {
          id: mockShiftPagi.id,
          nama: mockShiftPagi.nama,
        },
      } as typeof mockAbsensiHadir);

      const result = await absensiService.clockIn({
        shift_id: mockShiftPagi.id,
        karyawan_id: mockKaryawan1.id,
      });

      expect(result).toBeDefined();
      expect(prismaMock.absensi.create).toHaveBeenCalledTimes(1);
    });

    it("should throw InvariantError when karyawan already clocked in today", async () => {
      prismaMock.absensi.findUnique.mockResolvedValue(mockAbsensiHadir);

      await expect(
        absensiService.clockIn({
          shift_id: mockShiftPagi.id,
          karyawan_id: mockKaryawan1.id,
        })
      ).rejects.toMatchObject({
        name: "InvariantError",
        message: "Karyawan sudah melakukan clock-in hari ini",
      });
    });

    it("should throw NotFoundError when shift does not exist", async () => {
      prismaMock.absensi.findUnique.mockResolvedValue(null);
      prismaMock.shift.findUnique.mockResolvedValue(null);

      await expect(
        absensiService.clockIn({
          shift_id: 9999,
          karyawan_id: mockKaryawan1.id,
        })
      ).rejects.toMatchObject({
        name: "NotFoundError",
      });
    });
  });

  describe("clockOut", () => {
    it("should successfully clock out", async () => {
      const absensiNoClockOut = { ...mockAbsensiHadir, jam_keluar: null };
      prismaMock.absensi.findUnique.mockResolvedValue(absensiNoClockOut);
      prismaMock.absensi.update.mockResolvedValue({
        ...mockAbsensiHadir,
        jam_keluar: "17:05",
        karyawan: {
          id: mockKaryawan1.id,
          nipeg: mockKaryawan1.nipeg,
          nama: mockKaryawan1.nama,
        },
        shift: { id: mockShiftPagi.id, nama: mockShiftPagi.nama },
      } as typeof mockAbsensiHadir);

      const result = await absensiService.clockOut({
        karyawan_id: mockKaryawan1.id,
      });

      expect(result).toBeDefined();
      expect(prismaMock.absensi.update).toHaveBeenCalledTimes(1);
    });

    it("should throw InvariantError when not clocked in yet", async () => {
      prismaMock.absensi.findUnique.mockResolvedValue(null);

      await expect(
        absensiService.clockOut({ karyawan_id: mockKaryawan1.id })
      ).rejects.toMatchObject({
        name: "InvariantError",
        message: "Karyawan belum melakukan clock-in hari ini",
      });
    });

    it("should throw InvariantError when already clocked out", async () => {
      prismaMock.absensi.findUnique.mockResolvedValue(mockAbsensiHadir); // has jam_keluar

      await expect(
        absensiService.clockOut({ karyawan_id: mockKaryawan1.id })
      ).rejects.toMatchObject({
        name: "InvariantError",
        message: "Karyawan sudah melakukan clock-out hari ini",
      });
    });
  });

  describe("updateAbsensi", () => {
    it("should update status and keterangan successfully", async () => {
      prismaMock.absensi.findUnique.mockResolvedValue(mockAbsensiHadir);
      prismaMock.absensi.update.mockResolvedValue({
        ...mockAbsensiHadir,
        status: "IZIN",
        keterangan: "Izin keperluan keluarga",
        karyawan: { id: mockKaryawan1.id, nipeg: mockKaryawan1.nipeg, nama: mockKaryawan1.nama },
        shift: { id: mockShiftPagi.id, nama: mockShiftPagi.nama },
      } as never);

      const result = await absensiService.updateAbsensi(mockAbsensiHadir.id, {
        status: "IZIN",
        keterangan: "Izin keperluan keluarga",
      });

      expect(prismaMock.absensi.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: mockAbsensiHadir.id },
          data: expect.objectContaining({ status: "IZIN" }),
        })
      );
      expect(result).toBeDefined();
    });

    it("should throw NotFoundError when absensi does not exist", async () => {
      prismaMock.absensi.findUnique.mockResolvedValue(null);

      await expect(
        absensiService.updateAbsensi(9999, { status: "IZIN" })
      ).rejects.toMatchObject({
        name: "NotFoundError",
        statusCode: 404,
      });

      expect(prismaMock.absensi.update).not.toHaveBeenCalled();
    });
  });

  describe("rekapBulanan", () => {
    it("should return monthly summary for admin", async () => {
      prismaMock.absensi.findMany.mockResolvedValue([
        { ...mockAbsensiHadir, karyawan: {}, shift: {} },
        {
          ...mockAbsensiHadir,
          id: 2,
          status: "TERLAMBAT" as const,
          karyawan: {},
          shift: {},
        },
      ] as unknown as typeof mockAbsensiHadir[]);

      const result = await absensiService.rekapBulanan({
        bulan: 6,
        tahun: 2024,
        isAdmin: true,
        currentUserId: 1,
      });

      expect(result.total_hadir).toBe(1);
      expect(result.total_terlambat).toBe(1);
      expect(result.total_izin).toBe(0);
      expect(result.total_sakit).toBe(0);
      expect(result.total_absen).toBe(0);
      expect(result.detail).toHaveLength(2);
    });

    it("should filter by karyawan_id for non-admin", async () => {
      prismaMock.absensi.findMany.mockResolvedValue([
        { ...mockAbsensiHadir, karyawan: {}, shift: {} },
      ] as unknown as typeof mockAbsensiHadir[]);

      const result = await absensiService.rekapBulanan({
        bulan: 6,
        tahun: 2024,
        isAdmin: false,
        currentUserId: mockKaryawan1.id,
      });

      expect(prismaMock.absensi.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            karyawan_id: mockKaryawan1.id,
          }),
        })
      );
      expect(result.detail).toHaveLength(1);
    });
  });
});
