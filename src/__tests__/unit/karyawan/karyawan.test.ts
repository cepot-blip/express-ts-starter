import "../../setup";
import { mockDeep, mockReset } from "jest-mock-extended";
import { PrismaClient } from "@prisma/client";
import { KaryawanService } from "@/libs/services/Karyawan";
import {
  mockAdminKaryawan,
  mockKaryawan1,
  mockKaryawan2,
} from "../../mocks/karyawan.mock";

const prismaMock = mockDeep<PrismaClient>();

beforeEach(() => {
  mockReset(prismaMock);
});

describe("KaryawanService", () => {
  const karyawanService = new KaryawanService(prismaMock.karyawan);

  describe("getAll", () => {
    it("should return paginated karyawan", async () => {
      prismaMock.karyawan.count.mockResolvedValue(3);
      prismaMock.karyawan.findMany.mockResolvedValue([
        mockAdminKaryawan,
        mockKaryawan1,
        mockKaryawan2,
      ]);

      const result = await karyawanService.getAll({ page: 1, limit: 10 });

      expect(result.data).toHaveLength(3);
      expect(result.pagination.total).toBe(3);
      expect(result.pagination.page).toBe(1);
      expect(result.pagination.totalPages).toBe(1);
    });

    it("should filter karyawan by search term (nama/nipeg)", async () => {
      prismaMock.karyawan.count.mockResolvedValue(1);
      prismaMock.karyawan.findMany.mockResolvedValue([mockKaryawan1]);

      const result = await karyawanService.getAll({
        page: 1,
        limit: 10,
        search: "Budi",
      });

      expect(result.data).toHaveLength(1);
      expect(prismaMock.karyawan.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.any(Array),
          }),
        })
      );
    });

    it("should filter karyawan by departemen", async () => {
      prismaMock.karyawan.count.mockResolvedValue(1);
      prismaMock.karyawan.findMany.mockResolvedValue([mockKaryawan1]);

      const result = await karyawanService.getAll({
        page: 1,
        limit: 10,
        departemen: "Keuangan",
      });

      expect(result.data).toHaveLength(1);
      expect(prismaMock.karyawan.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ departemen: "Keuangan" }),
        })
      );
    });
  });

  describe("getById", () => {
    it("should return a karyawan by id", async () => {
      prismaMock.karyawan.findFirst.mockResolvedValue(mockKaryawan1);

      const result = await karyawanService.getById(mockKaryawan1.id);

      expect(result.email).toBe(mockKaryawan1.email);
      expect(prismaMock.karyawan.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: mockKaryawan1.id, deleted_at: null },
        })
      );
    });

    it("should throw NotFoundError when karyawan does not exist", async () => {
      prismaMock.karyawan.findFirst.mockResolvedValue(null);

      await expect(karyawanService.getById(9999)).rejects.toMatchObject({
        name: "NotFoundError",
        statusCode: 404,
      });
    });
  });

  describe("updateKaryawan", () => {
    it("should update karyawan data successfully", async () => {
      prismaMock.karyawan.findFirst.mockResolvedValue(mockKaryawan1);
      prismaMock.karyawan.update.mockResolvedValue({
        ...mockKaryawan1,
        jabatan: "Senior Developer",
      });

      const result = await karyawanService.updateKaryawan(mockKaryawan1.id, {
        jabatan: "Senior Developer",
      });

      expect(prismaMock.karyawan.update).toHaveBeenCalledTimes(1);
      expect(result).toBeDefined();
    });

    it("should throw NotFoundError when karyawan does not exist", async () => {
      prismaMock.karyawan.findFirst.mockResolvedValue(null);

      await expect(
        karyawanService.updateKaryawan(9999, { jabatan: "Developer" })
      ).rejects.toMatchObject({
        name: "NotFoundError",
        statusCode: 404,
      });
    });

    it("should throw InvariantError when new email is already in use", async () => {
      prismaMock.karyawan.findFirst.mockResolvedValue(mockKaryawan1);
      prismaMock.karyawan.findUnique.mockResolvedValue(mockKaryawan2);

      await expect(
        karyawanService.updateKaryawan(mockKaryawan1.id, {
          email: mockKaryawan2.email,
        })
      ).rejects.toMatchObject({
        name: "InvariantError",
        message: "Email is already in use",
      });
    });

    it("should allow updating email to the same value (no conflict)", async () => {
      prismaMock.karyawan.findFirst.mockResolvedValue(mockKaryawan1);
      prismaMock.karyawan.update.mockResolvedValue(mockKaryawan1);

      await karyawanService.updateKaryawan(mockKaryawan1.id, {
        email: mockKaryawan1.email,
      });

      expect(prismaMock.karyawan.findUnique).not.toHaveBeenCalled();
      expect(prismaMock.karyawan.update).toHaveBeenCalledTimes(1);
    });
  });

  describe("softDelete", () => {
    it("should soft-delete a karyawan", async () => {
      prismaMock.karyawan.findFirst.mockResolvedValue(mockKaryawan1);
      prismaMock.karyawan.update.mockResolvedValue({
        ...mockKaryawan1,
        deleted_at: new Date(),
      });

      await karyawanService.softDelete(mockKaryawan1.id);

      expect(prismaMock.karyawan.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: mockKaryawan1.id },
          data: expect.objectContaining({ deleted_at: expect.any(Date) }),
        })
      );
    });

    it("should throw NotFoundError when karyawan does not exist", async () => {
      prismaMock.karyawan.findFirst.mockResolvedValue(null);

      await expect(karyawanService.softDelete(9999)).rejects.toMatchObject({
        name: "NotFoundError",
      });
    });
  });
});
