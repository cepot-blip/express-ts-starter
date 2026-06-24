import { Request, Response } from "express";
import ShiftService from "@/libs/services/Shift";

const deleteShift = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params["id"] as string, 10);
  await ShiftService.delete(id);
  res.status(200).json({ success: true, message: "Shift deleted" });
};

export default deleteShift;
