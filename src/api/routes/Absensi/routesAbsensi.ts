import { Router } from "express";
import {
  getAbsensi,
  getAbsensiById,
  clockIn,
  clockOut,
  updateAbsensi,
  rekapBulanan,
} from "@/api/controllers/Absensi";
import authGuard from "@/api/middlewares/authGuard";
import checkRole from "@/api/middlewares/checkRole";
import { catchAsync } from "@/utils";

const router = Router();

router.use(authGuard);

router.get("/rekap/bulanan", catchAsync(rekapBulanan));
router.get("/", catchAsync(getAbsensi));
router.get("/:id", catchAsync(getAbsensiById));
router.post("/clock-in", catchAsync(clockIn));
router.patch("/clock-out", catchAsync(clockOut));
router.patch("/:id", checkRole(["ADMIN"]), catchAsync(updateAbsensi));

export default router;
