import { Absensi, StatusAbsensi } from "@prisma/client";
import { mockKaryawan1, mockKaryawan2 } from "./karyawan.mock";
import { mockShiftPagi } from "./shift.mock";

export const mockAbsensiHadir: Absensi = {
  id: 1,
  karyawan_id: mockKaryawan1.id,
  shift_id: mockShiftPagi.id,
  tanggal: new Date("2024-06-24"),
  jam_masuk: "08:05",
  jam_keluar: "17:10",
  status: StatusAbsensi.HADIR,
  keterangan: null,
  created_at: new Date("2024-06-24T08:05:00Z"),
  updated_at: new Date("2024-06-24T17:10:00Z"),
};

export const mockAbsensiTerlambat: Absensi = {
  id: 2,
  karyawan_id: mockKaryawan2.id,
  shift_id: mockShiftPagi.id,
  tanggal: new Date("2024-06-24"),
  jam_masuk: "08:30",
  jam_keluar: null,
  status: StatusAbsensi.TERLAMBAT,
  keterangan: "Terlambat karena macet",
  created_at: new Date("2024-06-24T08:30:00Z"),
  updated_at: new Date("2024-06-24T08:30:00Z"),
};

export const mockAbsensiList: Absensi[] = [
  mockAbsensiHadir,
  mockAbsensiTerlambat,
];
