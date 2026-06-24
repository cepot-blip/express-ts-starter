import { Response } from "express";
import { CustomRequest } from "@/types/CustomRequest";
import KaryawanService from "@/libs/services/Karyawan";
import KaryawanValidation from "@/validation/Karyawan";

const updateKaryawan = async (req: CustomRequest, res: Response): Promise<void> => {
  KaryawanValidation.validateUpdate(req.body);
  const id = parseInt(req.params["id"] as string, 10);
  const updated = await KaryawanService.updateKaryawan(id, req.body);
  res.status(200).json({ success: true, data: updated, message: "Karyawan updated" });
};

export default updateKaryawan;
