import { Response } from "express";
import { CustomRequest } from "@/types/CustomRequest";
import AbsensiService from "@/libs/services/Absensi";

const getAbsensiById = async (req: CustomRequest, res: Response): Promise<void> => {
  const id = parseInt(req.params["id"] as string, 10);
  const absensi = await AbsensiService.getById(id);
  res.status(200).json({ success: true, data: absensi });
};

export default getAbsensiById;
