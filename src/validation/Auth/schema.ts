import Joi from "joi";

export const registerSchema = Joi.object({
  nipeg: Joi.string().min(3).max(20).required().messages({
    "string.min": "nipeg must be at least 3 characters",
    "string.max": "nipeg must be at most 20 characters",
    "any.required": "nipeg is required",
  }),
  nama: Joi.string().min(2).max(100).required().messages({
    "string.min": "nama must be at least 2 characters",
    "string.max": "nama must be at most 100 characters",
    "any.required": "nama is required",
  }),
  email: Joi.string().email().required().messages({
    "string.email": "email must be a valid email address",
    "any.required": "email is required",
  }),
  password: Joi.string().min(6).required().messages({
    "string.min": "password must be at least 6 characters",
    "any.required": "password is required",
  }),
  jabatan: Joi.string().max(100).optional(),
  departemen: Joi.string().max(100).optional(),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    "string.email": "email must be a valid email address",
    "any.required": "email is required",
  }),
  password: Joi.string().required().messages({
    "any.required": "password is required",
  }),
});

export const updateMeSchema = Joi.object({
  nama: Joi.string().min(2).max(100).optional(),
  email: Joi.string().email().optional(),
  password: Joi.string().min(6).optional(),
}).min(1);
