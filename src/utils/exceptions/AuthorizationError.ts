import ClientError from "@/utils/exceptions/ClientError";

class AuthorizationError extends ClientError {
  constructor(message: string) {
    super(message, 403);
    this.name = "AuthorizationError";
  }
}

export default AuthorizationError;
