import { Response } from "express";
import { CustomRequest } from "@/types/CustomRequest";
import AbsensiService from "@/libs/services/Absensi";
import AbsensiValidation from "@/validation/Absensi";

const clockIn = async (req: CustomRequest, res: Response): Promise<void> => {
  AbsensiValidation.validateClockIn(req.body);
  const karyawan_id = req.decoded_token!.id;
  const { shift_id } = req.body;

  const absensi = await AbsensiService.clockIn({ shift_id, karyawan_id });
  res.status(201).json({ success: true, data: absensi, message: "Clock-in berhasil" });
};

export default clockIn;
