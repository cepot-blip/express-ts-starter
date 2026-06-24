import { Karyawan, Role } from "@prisma/client";

export const mockAdminKaryawan: Karyawan = {
  id: 1,
  nipeg: "ADM001",
  nama: "Administrator",
  email: "admin@example.com",
  password: "$2a$10$hashedpassword1",
  role: Role.ADMIN,
  jabatan: "System Administrator",
  departemen: "IT",
  created_at: new Date("2024-01-01T00:00:00Z"),
  updated_at: new Date("2024-01-01T00:00:00Z"),
  deleted_at: null,
};

export const mockKaryawan1: Karyawan = {
  id: 2,
  nipeg: "EMP001",
  nama: "Budi Santoso",
  email: "budi@example.com",
  password: "$2a$10$hashedpassword2",
  role: Role.KARYAWAN,
  jabatan: "Staff Keuangan",
  departemen: "Keuangan",
  created_at: new Date("2024-01-02T00:00:00Z"),
  updated_at: new Date("2024-01-02T00:00:00Z"),
  deleted_at: null,
};

export const mockKaryawan2: Karyawan = {
  id: 3,
  nipeg: "EMP002",
  nama: "Sari Dewi",
  email: "sari@example.com",
  password: "$2a$10$hashedpassword3",
  role: Role.KARYAWAN,
  jabatan: "Staff HRD",
  departemen: "HRD",
  created_at: new Date("2024-01-03T00:00:00Z"),
  updated_at: new Date("2024-01-03T00:00:00Z"),
  deleted_at: null,
};

export const mockKaryawanList: Karyawan[] = [
  mockAdminKaryawan,
  mockKaryawan1,
  mockKaryawan2,
];
