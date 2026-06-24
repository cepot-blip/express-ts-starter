import { Router } from "express";
import routesAuth from "@/api/routes/Auth/routesAuth";
import routesKaryawan from "@/api/routes/Karyawan/routesKaryawan";
import routesShift from "@/api/routes/Shift/routesShift";
import routesAbsensi from "@/api/routes/Absensi/routesAbsensi";

const router = Router();

router.use("/auth", routesAuth);
router.use("/karyawan", routesKaryawan);
router.use("/shifts", routesShift);
router.use("/absensi", routesAbsensi);

export default router;
