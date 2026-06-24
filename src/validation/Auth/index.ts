import InvariantError from "@/utils/exceptions/InvariantError";
import {
  registerSchema,
  loginSchema,
  updateMeSchema,
} from "@/validation/Auth/schema";

const AuthValidation = {
  validateRegister(payload: unknown): void {
    const { error } = registerSchema.validate(payload, { abortEarly: false });
    if (error) {
      throw new InvariantError(
        error.details.map((d) => d.message).join("; ")
      );
    }
  },

  validateLogin(payload: unknown): void {
    const { error } = loginSchema.validate(payload, { abortEarly: false });
    if (error) {
      throw new InvariantError(
        error.details.map((d) => d.message).join("; ")
      );
    }
  },

  validateUpdateMe(payload: unknown): void {
    const { error } = updateMeSchema.validate(payload, { abortEarly: false });
    if (error) {
      throw new InvariantError(
        error.details.map((d) => d.message).join("; ")
      );
    }
  },
};

export default AuthValidation;
