import { Response } from "express";
import { CustomRequest } from "@/types/CustomRequest";
import KaryawanService from "@/libs/services/Karyawan";

const getKaryawanById = async (req: CustomRequest, res: Response): Promise<void> => {
  const id = parseInt(req.params["id"] as string, 10);
  const karyawan = await KaryawanService.getById(id);
  res.status(200).json({ success: true, data: karyawan });
};

export default getKaryawanById;
