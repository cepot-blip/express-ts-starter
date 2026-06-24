import InvariantError from "@/utils/exceptions/InvariantError";
import { clockInSchema, updateAbsensiSchema } from "@/validation/Absensi/schema";

const AbsensiValidation = {
  validateClockIn(payload: unknown): void {
    const { error } = clockInSchema.validate(payload, { abortEarly: false });
    if (error) {
      throw new InvariantError(
        error.details.map((d) => d.message).join("; ")
      );
    }
  },

  validateUpdate(payload: unknown): void {
    const { error } = updateAbsensiSchema.validate(payload, {
      abortEarly: false,
    });
    if (error) {
      throw new InvariantError(
        error.details.map((d) => d.message).join("; ")
      );
    }
  },
};

export default AbsensiValidation;
