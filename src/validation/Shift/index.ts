import InvariantError from "@/utils/exceptions/InvariantError";
import { createShiftSchema, updateShiftSchema } from "@/validation/Shift/schema";

const ShiftValidation = {
  validateCreate(payload: unknown): void {
    const { error } = createShiftSchema.validate(payload, { abortEarly: false });
    if (error) {
      throw new InvariantError(
        error.details.map((d) => d.message).join("; ")
      );
    }
  },

  validateUpdate(payload: unknown): void {
    const { error } = updateShiftSchema.validate(payload, { abortEarly: false });
    if (error) {
      throw new InvariantError(
        error.details.map((d) => d.message).join("; ")
      );
    }
  },
};

export default ShiftValidation;
