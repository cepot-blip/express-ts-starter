import "module-alias/register";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import compression from "compression";
import router from "@/api/routes";
import ClientError from "@/utils/exceptions/ClientError";

const app = express();

app.use(cors());
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req: Request, res: Response) => {
  res.json({ success: true, message: "absensi-karyawan-api is running" });
});

app.use("/api/v1", router);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ClientError) {
    res.status(err.statusCode).json({ success: false, message: err.message });
    return;
  }

  console.error(err);
  res.status(500).json({ success: false, message: "Internal server error" });
});

export default app;
