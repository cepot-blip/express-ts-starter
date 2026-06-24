import { Response } from "express";
import { CustomRequest } from "@/types/CustomRequest";
import KaryawanService from "@/libs/services/Karyawan";

const deleteKaryawan = async (req: CustomRequest, res: Response): Promise<void> => {
  const id = parseInt(req.params["id"] as string, 10);
  await KaryawanService.softDelete(id);
  res.status(200).json({ success: true, message: "Karyawan deleted" });
};

export default deleteKaryawan;
