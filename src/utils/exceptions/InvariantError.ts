import ClientError from "@/utils/exceptions/ClientError";

class InvariantError extends ClientError {
  constructor(message: string) {
    super(message, 400);
    this.name = "InvariantError";
  }
}

export default InvariantError;
