import Joi from "joi";

export const createShiftSchema = Joi.object({
  nama: Joi.string().min(2).max(50).required().messages({
    "any.required": "nama is required",
  }),
  jam_masuk: Joi.string()
    .pattern(/^\d{2}:\d{2}$/)
    .required()
    .messages({
      "string.pattern.base": "jam_masuk must be in HH:mm format",
      "any.required": "jam_masuk is required",
    }),
  jam_keluar: Joi.string()
    .pattern(/^\d{2}:\d{2}$/)
    .required()
    .messages({
      "string.pattern.base": "jam_keluar must be in HH:mm format",
      "any.required": "jam_keluar is required",
    }),
  toleransi: Joi.number().integer().min(0).max(60).optional(),
});

export const updateShiftSchema = Joi.object({
  nama: Joi.string().min(2).max(50).optional(),
  jam_masuk: Joi.string()
    .pattern(/^\d{2}:\d{2}$/)
    .optional()
    .messages({ "string.pattern.base": "jam_masuk must be in HH:mm format" }),
  jam_keluar: Joi.string()
    .pattern(/^\d{2}:\d{2}$/)
    .optional()
    .messages({ "string.pattern.base": "jam_keluar must be in HH:mm format" }),
  toleransi: Joi.number().integer().min(0).max(60).optional(),
}).min(1);
