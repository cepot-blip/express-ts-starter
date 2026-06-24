import { Request, Response } from "express";
import AuthService from "@/libs/services/Auth";
import AuthValidation from "@/validation/Auth";

const register = async (req: Request, res: Response): Promise<void> => {
  AuthValidation.validateRegister(req.body);
  const user = await AuthService.register(req.body);
  res.status(201).json({ success: true, data: user, message: "Registered successfully" });
};

export default register;
