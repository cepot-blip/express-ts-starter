import Joi from "joi";

export const clockInSchema = Joi.object({
  shift_id: Joi.number().integer().positive().required().messages({
    "any.required": "shift_id is required",
  }),
});

export const updateAbsensiSchema = Joi.object({
  status: Joi.string()
    .valid("HADIR", "TERLAMBAT", "IZIN", "SAKIT", "ABSEN")
    .optional(),
  keterangan: Joi.string().max(500).optional().allow(""),
}).min(1);
