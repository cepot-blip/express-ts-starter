import { Response } from "express";
import { CustomRequest } from "@/types/CustomRequest";
import KaryawanService from "@/libs/services/Karyawan";

const getKaryawan = async (req: CustomRequest, res: Response): Promise<void> => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const search = req.query.search as string | undefined;
  const departemen = req.query.departemen as string | undefined;

  const result = await KaryawanService.getAll({ page, limit, search, departemen });

  res.status(200).json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
};

export default getKaryawan;
