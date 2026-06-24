import { Request, Response } from "express";
import ShiftService from "@/libs/services/Shift";
import ShiftValidation from "@/validation/Shift";

const updateShift = async (req: Request, res: Response): Promise<void> => {
  ShiftValidation.validateUpdate(req.body);
  const id = parseInt(req.params["id"] as string, 10);
  const updated = await ShiftService.update(id, req.body);
  res.status(200).json({ success: true, data: updated, message: "Shift updated" });
};

export default updateShift;
