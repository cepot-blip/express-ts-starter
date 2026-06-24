import { Request, Response } from "express";
import ShiftService from "@/libs/services/Shift";

const getShiftById = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params["id"] as string, 10);
  const shift = await ShiftService.getById(id);
  res.status(200).json({ success: true, data: shift });
};

export default getShiftById;
