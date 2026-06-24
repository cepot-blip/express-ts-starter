import { Response } from "express";
import { CustomRequest } from "@/types/CustomRequest";
import AbsensiService from "@/libs/services/Absensi";
import InvariantError from "@/utils/exceptions/InvariantError";

const rekapBulanan = async (req: CustomRequest, res: Response): Promise<void> => {
  const token = req.decoded_token!;
  const isAdmin = token.role === "ADMIN";

  const bulan = parseInt(req.query.bulan as string);
  const tahun = parseInt(req.query.tahun as string);

  if (!bulan || !tahun || bulan < 1 || bulan > 12) {
    throw new InvariantError("bulan (1-12) dan tahun are required");
  }

  const karyawan_id = req.query.karyawan_id
    ? parseInt(req.query.karyawan_id as string)
    : undefined;

  const result = await AbsensiService.rekapBulanan({
    bulan,
    tahun,
    karyawan_id,
    isAdmin,
    currentUserId: token.id,
  });

  res.status(200).json({ success: true, data: result });
};

export default rekapBulanan;
