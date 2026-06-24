import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import router from "@/api/routes";
import ClientError from "@/utils/exceptions/ClientError";

const testApp = express();

testApp.use(cors());
testApp.use(express.json());
testApp.use(express.urlencoded({ extended: true }));

testApp.get("/", (_req: Request, res: Response) => {
  res.json({ success: true, message: "test ok" });
});

testApp.use("/api/v1", router);

testApp.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

testApp.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ClientError) {
    res.status(err.statusCode).json({ success: false, message: err.message });
    return;
  }
  res.status(500).json({ success: false, message: "Internal server error" });
});

export default testApp;
