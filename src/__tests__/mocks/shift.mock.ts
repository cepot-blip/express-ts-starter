import { Shift } from "@prisma/client";

export const mockShiftPagi: Shift = {
  id: 1,
  nama: "Pagi",
  jam_masuk: "08:00",
  jam_keluar: "17:00",
  toleransi: 15,
  created_at: new Date("2024-01-01T00:00:00Z"),
  updated_at: new Date("2024-01-01T00:00:00Z"),
};

export const mockShiftSiang: Shift = {
  id: 2,
  nama: "Siang",
  jam_masuk: "13:00",
  jam_keluar: "22:00",
  toleransi: 15,
  created_at: new Date("2024-01-01T00:00:00Z"),
  updated_at: new Date("2024-01-01T00:00:00Z"),
};

export const mockShiftList: Shift[] = [mockShiftPagi, mockShiftSiang];
