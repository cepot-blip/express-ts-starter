import { Request } from "express";
import { Role } from "@prisma/client";

export interface DecodedToken {
  id: number;
  email: string;
  nipeg: string;
  jabatan?: string;
  departemen?: string;
  role: Role;
  iat?: number;
  exp?: number;
}

export interface CustomRequest extends Request {
  decoded_token?: DecodedToken;
}
