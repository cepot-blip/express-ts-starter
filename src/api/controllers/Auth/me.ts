import { Response } from "express";
import { CustomRequest } from "@/types/CustomRequest";
import AuthService from "@/libs/services/Auth";

const me = async (req: CustomRequest, res: Response): Promise<void> => {
  const userId = req.decoded_token!.id;
  const user = await AuthService.getMe(userId);
  res.status(200).json({ success: true, data: user });
};

export default me;
