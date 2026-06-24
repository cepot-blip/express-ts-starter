import "module-alias/register";
import dotenv from "dotenv";
dotenv.config();

import prisma from "@/models/prismaClient";
import { hashPassword } from "@/utils/hasher";

function getTodayDateStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

async function main() {
  console.log("Seeding database...");

  await prisma.absensi.deleteMany();
  await prisma.shift.deleteMany();
  await prisma.karyawan.deleteMany();

  const adminPassword = await hashPassword("admin123");
  const admin = await prisma.karyawan.create({
    data: {
      nipeg: "ADM001",
      nama: "Administrator",
      email: "admin@example.com",
      password: adminPassword,
      role: "ADMIN",
      jabatan: "System Administrator",
      departemen: "IT",
    },
  });

  const kar1Password = await hashPassword("karyawan123");
  const karyawan1 = await prisma.karyawan.create({
    data: {
      nipeg: "EMP001",
      nama: "Budi Santoso",
      email: "budi@example.com",
      password: kar1Password,
      role: "KARYAWAN",
      jabatan: "Staff Keuangan",
      departemen: "Keuangan",
    },
  });

  const kar2Password = await hashPassword("karyawan123");
  const karyawan2 = await prisma.karyawan.create({
    data: {
      nipeg: "EMP002",
      nama: "Sari Dewi",
      email: "sari@example.com",
      password: kar2Password,
      role: "KARYAWAN",
      jabatan: "Staff HRD",
      departemen: "HRD",
    },
  });

  const kar3Password = await hashPassword("karyawan123");
  const karyawan3 = await prisma.karyawan.create({
    data: {
      nipeg: "EMP003",
      nama: "Ahmad Fauzi",
      email: "ahmad@example.com",
      password: kar3Password,
      role: "KARYAWAN",
      jabatan: "Staff Operasional",
      departemen: "Operasional",
    },
  });

  const shiftPagi = await prisma.shift.create({
    data: {
      nama: "Pagi",
      jam_masuk: "08:00",
      jam_keluar: "17:00",
      toleransi: 15,
    },
  });

  const shiftSiang = await prisma.shift.create({
    data: {
      nama: "Siang",
      jam_masuk: "13:00",
      jam_keluar: "22:00",
      toleransi: 15,
    },
  });

  const todayStr = getTodayDateStr();
  const today = new Date(todayStr);

  await prisma.absensi.create({
    data: {
      karyawan_id: karyawan1.id,
      shift_id: shiftPagi.id,
      tanggal: today,
      jam_masuk: "08:05",
      jam_keluar: "17:10",
      status: "HADIR",
    },
  });

  await prisma.absensi.create({
    data: {
      karyawan_id: karyawan2.id,
      shift_id: shiftPagi.id,
      tanggal: today,
      jam_masuk: "08:30",
      jam_keluar: null,
      status: "TERLAMBAT",
      keterangan: "Terlambat karena macet",
    },
  });

  await prisma.absensi.create({
    data: {
      karyawan_id: karyawan3.id,
      shift_id: shiftSiang.id,
      tanggal: today,
      jam_masuk: null,
      jam_keluar: null,
      status: "IZIN",
      keterangan: "Izin keperluan keluarga",
    },
  });

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  await prisma.absensi.create({
    data: {
      karyawan_id: karyawan1.id,
      shift_id: shiftPagi.id,
      tanggal: yesterday,
      jam_masuk: "08:00",
      jam_keluar: "17:00",
      status: "HADIR",
    },
  });

  await prisma.absensi.create({
    data: {
      karyawan_id: karyawan2.id,
      shift_id: shiftPagi.id,
      tanggal: yesterday,
      jam_masuk: null,
      jam_keluar: null,
      status: "SAKIT",
      keterangan: "Sakit demam",
    },
  });

  console.log("Seed complete.");
  console.log(`  Admin      : admin@example.com     / admin123`);
  console.log(`  Karyawan 1 : budi@example.com      / karyawan123`);
  console.log(`  Karyawan 2 : sari@example.com      / karyawan123`);
  console.log(`  Karyawan 3 : ahmad@example.com     / karyawan123`);
  console.log(`  Shifts     : Pagi (08:00-17:00), Siang (13:00-22:00)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
