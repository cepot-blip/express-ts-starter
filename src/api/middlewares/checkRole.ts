import { Response, NextFunction } from "express";
import { Role } from "@prisma/client";
import { CustomRequest } from "@/types/CustomRequest";

const checkRole =
  (roles: Role[]) =>
  (req: CustomRequest, res: Response, next: NextFunction): void => {
    const token = req.decoded_token;

    if (!token) {
      res
        .status(401)
        .json({ success: false, message: "Unauthorized: no token" });
      return;
    }

    if (!roles.includes(token.role)) {
      res.status(403).json({
        success: false,
        message: "Forbidden: insufficient permissions",
      });
      return;
    }

    next();
  };

export default checkRole;
