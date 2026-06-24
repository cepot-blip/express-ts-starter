import Joi from "joi";

export const updateKaryawanSchema = Joi.object({
  nama: Joi.string().min(2).max(100).optional(),
  email: Joi.string().email().optional(),
  password: Joi.string().min(6).optional(),
  jabatan: Joi.string().max(100).optional().allow(""),
  departemen: Joi.string().max(100).optional().allow(""),
  role: Joi.string().valid("ADMIN", "KARYAWAN").optional(),
}).min(1);
