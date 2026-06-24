import { jest } from "@jest/globals";

process.env.JWT_SECRET = "test_jwt_secret";
process.env.API_SECRET = "test_api_secret";
process.env.JWT_EXPIRES_IN = "7d";
process.env.BCRYPT_SALT_ROUNDS = "1";
process.env.NODE_ENV = "test";

jest.spyOn(console, "error").mockImplementation(() => {});
