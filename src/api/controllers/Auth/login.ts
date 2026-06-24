import { Request, Response } from "express";
import AuthService from "@/libs/services/Auth";
import AuthValidation from "@/validation/Auth";

const login = async (req: Request, res: Response): Promise<void> => {
  AuthValidation.validateLogin(req.body);
  const result = await AuthService.login(req.body);
  res.status(200).json({ success: true, data: result, message: "Login successful" });
};

export default login;
