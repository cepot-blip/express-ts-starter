import { Response } from "express";
import { CustomRequest } from "@/types/CustomRequest";
import AbsensiService from "@/libs/services/Absensi";

const clockOut = async (req: CustomRequest, res: Response): Promise<void> => {
  const karyawan_id = req.decoded_token!.id;
  const absensi = await AbsensiService.clockOut({ karyawan_id });
  res.status(200).json({ success: true, data: absensi, message: "Clock-out berhasil" });
};

export default clockOut;
