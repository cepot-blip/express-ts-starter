import jwt from "jsonwebtoken";
import CryptoJS from "crypto-js";

const JWT_SECRET = process.env.JWT_SECRET ?? "test_jwt_secret";
const API_SECRET = process.env.API_SECRET ?? "test_api_secret";

function generateToken(payload: object, expiresIn = "7d"): string {
  const token = jwt.sign(payload, JWT_SECRET, {
    expiresIn,
  } as jwt.SignOptions);
  return CryptoJS.AES.encrypt(token, API_SECRET).toString();
}

export const adminToken = generateToken({
  id: 1,
  email: "admin@example.com",
  nipeg: "ADM001",
  jabatan: "System Administrator",
  departemen: "IT",
  role: "ADMIN",
});

export const karyawanToken = generateToken({
  id: 2,
  email: "budi@example.com",
  nipeg: "EMP001",
  jabatan: "Staff Keuangan",
  departemen: "Keuangan",
  role: "KARYAWAN",
});

export const expiredToken = generateToken(
  {
    id: 1,
    email: "admin@example.com",
    nipeg: "ADM001",
    role: "ADMIN",
  },
  "-1s"
);
