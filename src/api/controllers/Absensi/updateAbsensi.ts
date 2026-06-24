import { Response } from "express";
import { CustomRequest } from "@/types/CustomRequest";
import AbsensiService from "@/libs/services/Absensi";
import AbsensiValidation from "@/validation/Absensi";

const updateAbsensi = async (req: CustomRequest, res: Response): Promise<void> => {
  AbsensiValidation.validateUpdate(req.body);
  const id = parseInt(req.params["id"] as string, 10);
  const updated = await AbsensiService.updateAbsensi(id, req.body);
  res.status(200).json({ success: true, data: updated, message: "Absensi updated" });
};

export default updateAbsensi;
