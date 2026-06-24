import "../../setup";
import { mockDeep, mockReset } from "jest-mock-extended";
import { PrismaClient } from "@prisma/client";
import { AuthService } from "@/libs/services/Auth";
import { mockAdminKaryawan, mockKaryawan1 } from "../../mocks/karyawan.mock";
import bcrypt from "bcryptjs";

const prismaMock = mockDeep<PrismaClient>();

beforeEach(() => {
  mockReset(prismaMock);
});

describe("AuthService", () => {
  const authService = new AuthService(prismaMock.karyawan);

  describe("register", () => {
    it("should register a new karyawan successfully", async () => {
      prismaMock.karyawan.findUnique.mockResolvedValue(null);
      prismaMock.karyawan.create.mockResolvedValue({
        id: mockKaryawan1.id,
        nipeg: mockKaryawan1.nipeg,
        nama: mockKaryawan1.nama,
        email: mockKaryawan1.email,
        role: mockKaryawan1.role,
        jabatan: mockKaryawan1.jabatan,
        departemen: mockKaryawan1.departemen,
        created_at: mockKaryawan1.created_at,
      } as typeof mockKaryawan1);

      const result = await authService.register({
        nipeg: mockKaryawan1.nipeg,
        nama: mockKaryawan1.nama,
        email: mockKaryawan1.email,
        password: "password123",
      });

      expect(result.email).toBe(mockKaryawan1.email);
      expect(prismaMock.karyawan.create).toHaveBeenCalledTimes(1);
    });

    it("should throw InvariantError when email is already registered", async () => {
      prismaMock.karyawan.findUnique.mockResolvedValue(mockKaryawan1);

      await expect(
        authService.register({
          nipeg: "NEW001",
          nama: "Duplicate",
          email: mockKaryawan1.email,
          password: "password123",
        })
      ).rejects.toMatchObject({
        name: "InvariantError",
        message: "Email is already registered",
      });
    });
  });

  describe("login", () => {
    it("should return an encrypted token on successful login", async () => {
      const hashedPassword = await bcrypt.hash("password123", 1);
      prismaMock.karyawan.findUnique.mockResolvedValue({
        ...mockAdminKaryawan,
        password: hashedPassword,
      });

      const result = await authService.login({
        email: mockAdminKaryawan.email,
        password: "password123",
      });

      expect(result).toHaveProperty("token");
      expect(typeof result.token).toBe("string");
    });

    it("should throw ClientError on wrong password", async () => {
      const hashedPassword = await bcrypt.hash("correctpassword", 1);
      prismaMock.karyawan.findUnique.mockResolvedValue({
        ...mockAdminKaryawan,
        password: hashedPassword,
      });

      await expect(
        authService.login({
          email: mockAdminKaryawan.email,
          password: "wrongpassword",
        })
      ).rejects.toMatchObject({
        statusCode: 401,
        message: "Invalid email or password",
      });
    });

    it("should throw NotFoundError when karyawan does not exist", async () => {
      prismaMock.karyawan.findUnique.mockResolvedValue(null);

      await expect(
        authService.login({
          email: "ghost@example.com",
          password: "password123",
        })
      ).rejects.toMatchObject({
        name: "NotFoundError",
        message: "Karyawan not found",
      });
    });
  });

  describe("getMe", () => {
    it("should return authenticated karyawan data", async () => {
      prismaMock.karyawan.findFirst.mockResolvedValue(mockAdminKaryawan);

      const result = await authService.getMe(mockAdminKaryawan.id);

      expect(result.email).toBe(mockAdminKaryawan.email);
      expect(prismaMock.karyawan.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: mockAdminKaryawan.id, deleted_at: null },
        })
      );
    });

    it("should throw NotFoundError when karyawan is deleted", async () => {
      prismaMock.karyawan.findFirst.mockResolvedValue(null);

      await expect(authService.getMe(9999)).rejects.toMatchObject({
        name: "NotFoundError",
      });
    });
  });

  describe("updateMe", () => {
    it("should update karyawan profile successfully", async () => {
      prismaMock.karyawan.findFirst.mockResolvedValue(mockAdminKaryawan);
      prismaMock.karyawan.update.mockResolvedValue({
        ...mockAdminKaryawan,
        nama: "Updated Name",
      });

      const result = await authService.updateMe(mockAdminKaryawan.id, {
        nama: "Updated Name",
      });

      expect(prismaMock.karyawan.update).toHaveBeenCalledTimes(1);
      expect(result).toBeDefined();
    });

    it("should throw InvariantError when new email is already taken", async () => {
      prismaMock.karyawan.findFirst.mockResolvedValue(mockAdminKaryawan);
      prismaMock.karyawan.findUnique.mockResolvedValue(mockKaryawan1); // email taken

      await expect(
        authService.updateMe(mockAdminKaryawan.id, {
          email: mockKaryawan1.email,
        })
      ).rejects.toMatchObject({
        name: "InvariantError",
        message: "Email is already in use",
      });
    });
  });
});
