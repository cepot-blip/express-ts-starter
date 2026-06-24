import { Prisma } from "@prisma/client";
import jwt from "jsonwebtoken";
import CryptoJS from "crypto-js";
import { KaryawanModels } from "@/models/Models";
import { hashPassword, comparePassword } from "@/utils/hasher";
import NotFoundError from "@/utils/exceptions/NotFoundError";
import InvariantError from "@/utils/exceptions/InvariantError";
import ClientError from "@/utils/exceptions/ClientError";

type KaryawanModel = typeof KaryawanModels;

interface RegisterPayload {
  nipeg: string;
  nama: string;
  email: string;
  password: string;
  jabatan?: string;
  departemen?: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface UpdateMePayload {
  nama?: string;
  email?: string;
  password?: string;
}

class AuthService {
  constructor(private model: KaryawanModel) {}

  async register(payload: RegisterPayload) {
    const { nipeg, nama, email, password, jabatan, departemen } = payload;

    const existingEmail = await this.model.findUnique({ where: { email } });
    if (existingEmail) {
      throw new InvariantError("Email is already registered");
    }

    const existingNipeg = await this.model.findUnique({ where: { nipeg } });
    if (existingNipeg) {
      throw new InvariantError("NIPEG is already registered");
    }

    const hashed = await hashPassword(password);
    const karyawan = await this.model.create({
      data: { nipeg, nama, email, password: hashed, jabatan, departemen },
      select: {
        id: true,
        nipeg: true,
        nama: true,
        email: true,
        role: true,
        jabatan: true,
        departemen: true,
        created_at: true,
      },
    });

    return karyawan;
  }

  async login(payload: LoginPayload) {
    const { email, password } = payload;

    const karyawan = await this.model.findUnique({
      where: { email, deleted_at: null },
    });
    if (!karyawan) {
      throw new NotFoundError("Karyawan not found");
    }

    const valid = await comparePassword(password, karyawan.password);
    if (!valid) {
      throw new ClientError("Invalid email or password", 401);
    }

    const jwtSecret = process.env.JWT_SECRET ?? "secret";
    const jwtExpiresIn = process.env.JWT_EXPIRES_IN ?? "7d";
    const apiSecret = process.env.API_SECRET ?? "apisecret";

    const token = jwt.sign(
      {
        id: karyawan.id,
        email: karyawan.email,
        nipeg: karyawan.nipeg,
        jabatan: karyawan.jabatan,
        departemen: karyawan.departemen,
        role: karyawan.role,
      },
      jwtSecret,
      { expiresIn: jwtExpiresIn } as jwt.SignOptions
    );

    const encrypted = CryptoJS.AES.encrypt(token, apiSecret).toString();

    return { token: encrypted };
  }

  async getMe(userId: number) {
    const karyawan = await this.model.findFirst({
      where: { id: userId, deleted_at: null },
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
      throw new NotFoundError("Karyawan not found");
    }

    return karyawan;
  }

  async updateMe(userId: number, payload: UpdateMePayload) {
    const { nama, email, password } = payload;

    const karyawan = await this.model.findFirst({
      where: { id: userId, deleted_at: null },
    });

    if (!karyawan) {
      throw new NotFoundError("Karyawan not found");
    }

    if (email && email !== karyawan.email) {
      const existing = await this.model.findUnique({ where: { email } });
      if (existing) {
        throw new InvariantError("Email is already in use");
      }
    }

    const updateData: Prisma.KaryawanUpdateInput = {};
    if (nama) updateData.nama = nama;
    if (email) updateData.email = email;
    if (password) updateData.password = await hashPassword(password);

    const updated = await this.model.update({
      where: { id: userId },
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
}

export default new AuthService(KaryawanModels);
export { AuthService };
