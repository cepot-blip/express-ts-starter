import { Response } from "express";
import { CustomRequest } from "@/types/CustomRequest";
import AbsensiService from "@/libs/services/Absensi";
import { StatusAbsensi } from "@prisma/client";

const getAbsensi = async (req: CustomRequest, res: Response): Promise<void> => {
  const token = req.decoded_token!;
  const isAdmin = token.role === "ADMIN";

  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const tanggal = req.query.tanggal as string | undefined;
  const bulan = req.query.bulan ? parseInt(req.query.bulan as string) : undefined;
  const tahun = req.query.tahun ? parseInt(req.query.tahun as string) : undefined;
  const karyawan_id = req.query.karyawan_id
    ? parseInt(req.query.karyawan_id as string)
    : undefined;
  const status = req.query.status as StatusAbsensi | undefined;

  const result = await AbsensiService.getAll({
    page,
    limit,
    tanggal,
    bulan,
    tahun,
    karyawan_id,
    status,
    isAdmin,
    currentUserId: token.id,
  });

  res.status(200).json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
};

export default getAbsensi;
