import "../../setup";
import { mockDeep, mockReset } from "jest-mock-extended";
import { PrismaClient } from "@prisma/client";
import { ShiftService } from "@/libs/services/Shift";
import { mockShiftPagi, mockShiftSiang, mockShiftList } from "../../mocks/shift.mock";

const prismaMock = mockDeep<PrismaClient>();

beforeEach(() => {
  mockReset(prismaMock);
});

describe("ShiftService", () => {
  const shiftService = new ShiftService(prismaMock.shift);

  describe("getAll", () => {
    it("should return all shifts ordered by jam_masuk", async () => {
      prismaMock.shift.findMany.mockResolvedValue(mockShiftList);

      const result = await shiftService.getAll();

      expect(result).toHaveLength(2);
      expect(prismaMock.shift.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ orderBy: { jam_masuk: "asc" } })
      );
    });

    it("should return empty array when no shifts exist", async () => {
      prismaMock.shift.findMany.mockResolvedValue([]);

      const result = await shiftService.getAll();

      expect(result).toHaveLength(0);
    });
  });

  describe("getById", () => {
    it("should return a shift by id", async () => {
      prismaMock.shift.findUnique.mockResolvedValue(mockShiftPagi);

      const result = await shiftService.getById(mockShiftPagi.id);

      expect(result.id).toBe(mockShiftPagi.id);
      expect(result.nama).toBe(mockShiftPagi.nama);
      expect(prismaMock.shift.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: mockShiftPagi.id } })
      );
    });

    it("should throw NotFoundError when shift does not exist", async () => {
      prismaMock.shift.findUnique.mockResolvedValue(null);

      await expect(shiftService.getById(9999)).rejects.toMatchObject({
        name: "NotFoundError",
        statusCode: 404,
      });
    });
  });

  describe("create", () => {
    it("should create a new shift successfully", async () => {
      prismaMock.shift.findUnique.mockResolvedValue(null);
      prismaMock.shift.create.mockResolvedValue(mockShiftPagi);

      const result = await shiftService.create({
        nama: "Pagi",
        jam_masuk: "08:00",
        jam_keluar: "17:00",
        toleransi: 15,
      });

      expect(result.nama).toBe("Pagi");
      expect(prismaMock.shift.create).toHaveBeenCalledTimes(1);
    });

    it("should use default toleransi of 15 when not provided", async () => {
      prismaMock.shift.findUnique.mockResolvedValue(null);
      prismaMock.shift.create.mockResolvedValue(mockShiftPagi);

      await shiftService.create({
        nama: "Pagi",
        jam_masuk: "08:00",
        jam_keluar: "17:00",
      });

      expect(prismaMock.shift.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ toleransi: 15 }),
        })
      );
    });

    it("should throw InvariantError when shift name already exists", async () => {
      prismaMock.shift.findUnique.mockResolvedValue(mockShiftPagi);

      await expect(
        shiftService.create({
          nama: "Pagi",
          jam_masuk: "08:00",
          jam_keluar: "17:00",
        })
      ).rejects.toMatchObject({
        name: "InvariantError",
        message: "Shift name already exists",
      });

      expect(prismaMock.shift.create).not.toHaveBeenCalled();
    });
  });

  describe("update", () => {
    it("should update a shift successfully", async () => {
      prismaMock.shift.findUnique.mockResolvedValueOnce(mockShiftPagi);
      prismaMock.shift.update.mockResolvedValue({
        ...mockShiftPagi,
        toleransi: 30,
      });

      const result = await shiftService.update(mockShiftPagi.id, {
        toleransi: 30,
      });

      expect(prismaMock.shift.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: mockShiftPagi.id },
          data: expect.objectContaining({ toleransi: 30 }),
        })
      );
      expect(result).toBeDefined();
    });

    it("should throw NotFoundError when shift does not exist", async () => {
      prismaMock.shift.findUnique.mockResolvedValue(null);

      await expect(
        shiftService.update(9999, { toleransi: 30 })
      ).rejects.toMatchObject({
        name: "NotFoundError",
      });
    });

    it("should throw InvariantError when new nama is already taken by another shift", async () => {
      prismaMock.shift.findUnique
        .mockResolvedValueOnce(mockShiftPagi)   // existing shift
        .mockResolvedValueOnce(mockShiftSiang); // nama conflict

      await expect(
        shiftService.update(mockShiftPagi.id, { nama: "Siang" })
      ).rejects.toMatchObject({
        name: "InvariantError",
        message: "Shift name already exists",
      });
    });

    it("should allow updating nama to the same value (no conflict)", async () => {
      prismaMock.shift.findUnique.mockResolvedValueOnce(mockShiftPagi);
      prismaMock.shift.update.mockResolvedValue(mockShiftPagi);

      await shiftService.update(mockShiftPagi.id, { nama: "Pagi" });

      expect(prismaMock.shift.update).toHaveBeenCalledTimes(1);
    });
  });

  describe("delete", () => {
    it("should delete a shift successfully", async () => {
      prismaMock.shift.findUnique.mockResolvedValue(mockShiftPagi);
      prismaMock.shift.delete.mockResolvedValue(mockShiftPagi);

      await shiftService.delete(mockShiftPagi.id);

      expect(prismaMock.shift.delete).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: mockShiftPagi.id } })
      );
    });

    it("should throw NotFoundError when shift does not exist", async () => {
      prismaMock.shift.findUnique.mockResolvedValue(null);

      await expect(shiftService.delete(9999)).rejects.toMatchObject({
        name: "NotFoundError",
      });

      expect(prismaMock.shift.delete).not.toHaveBeenCalled();
    });
  });
});
