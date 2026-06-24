import { Router } from "express";
import { getKaryawan, getKaryawanById, updateKaryawan, deleteKaryawan } from "@/api/controllers/Karyawan";
import authGuard from "@/api/middlewares/authGuard";
import checkRole from "@/api/middlewares/checkRole";
import { catchAsync } from "@/utils";

const router = Router();

router.use(authGuard);
router.use(checkRole(["ADMIN"]));

router.get("/", catchAsync(getKaryawan));
router.get("/:id", catchAsync(getKaryawanById));
router.patch("/:id", catchAsync(updateKaryawan));
router.delete("/:id", catchAsync(deleteKaryawan));

export default router;
