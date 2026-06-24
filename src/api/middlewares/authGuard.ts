import { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import CryptoJS from "crypto-js";
import { CustomRequest, DecodedToken } from "@/types/CustomRequest";
import ClientError from "@/utils/exceptions/ClientError";

const authGuard = (
  req: CustomRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new ClientError("Missing or invalid authorization header", 401);
    }

    const encryptedToken = authHeader.split(" ")[1];
    const apiSecret = process.env.API_SECRET ?? "apisecret";

    let decryptedToken: string;
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedToken, apiSecret);
      decryptedToken = bytes.toString(CryptoJS.enc.Utf8);
    } catch {
      throw new ClientError("Invalid token", 401);
    }

    if (!decryptedToken) {
      throw new ClientError("Invalid token", 401);
    }

    const jwtSecret = process.env.JWT_SECRET ?? "secret";
    const decoded = jwt.verify(decryptedToken, jwtSecret) as DecodedToken;

    req.decoded_token = decoded;
    next();
  } catch (err) {
    if (err instanceof ClientError) {
      res.status(err.statusCode).json({ success: false, message: err.message });
      return;
    }
    if (err instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ success: false, message: "Invalid token" });
      return;
    }
    if (err instanceof jwt.TokenExpiredError) {
      res.status(401).json({ success: false, message: "Token expired" });
      return;
    }
    res.status(401).json({ success: false, message: "Unauthorized" });
  }
};

export default authGuard;
