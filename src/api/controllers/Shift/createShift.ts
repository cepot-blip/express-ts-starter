import { Request, Response } from "express";
import ShiftService from "@/libs/services/Shift";
import ShiftValidation from "@/validation/Shift";

const createShift = async (req: Request, res: Response): Promise<void> => {
  ShiftValidation.validateCreate(req.body);
  const shift = await ShiftService.create(req.body);
  res.status(201).json({ success: true, data: shift, message: "Shift created" });
};

export default createShift;
