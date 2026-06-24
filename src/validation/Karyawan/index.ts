import InvariantError from "@/utils/exceptions/InvariantError";
import { updateKaryawanSchema } from "@/validation/Karyawan/schema";

const KaryawanValidation = {
  validateUpdate(payload: unknown): void {
    const { error } = updateKaryawanSchema.validate(payload, {
      abortEarly: false,
    });
    if (error) {
      throw new InvariantError(
        error.details.map((d) => d.message).join("; ")
      );
    }
  },
};

export default KaryawanValidation;
