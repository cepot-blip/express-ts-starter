import { Response } from "express";
import { CustomRequest } from "@/types/CustomRequest";
import AuthService from "@/libs/services/Auth";
import AuthValidation from "@/validation/Auth";

const updateMe = async (req: CustomRequest, res: Response): Promise<void> => {
  AuthValidation.validateUpdateMe(req.body);
  const userId = req.decoded_token!.id;
  const updated = await AuthService.updateMe(userId, req.body);
  res
    .status(200)
    .json({ success: true, data: updated, message: "Profile updated" });
};

export default updateMe;
