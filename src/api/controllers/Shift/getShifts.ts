import { Request, Response } from "express";
import ShiftService from "@/libs/services/Shift";

const getShifts = async (_req: Request, res: Response): Promise<void> => {
  const shifts = await ShiftService.getAll();
  res.status(200).json({ success: true, data: shifts });
};

export default getShifts;
