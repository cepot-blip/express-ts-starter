import { Router } from "express";
import { getShifts, getShiftById, createShift, updateShift, deleteShift } from "@/api/controllers/Shift";
import authGuard from "@/api/middlewares/authGuard";
import checkRole from "@/api/middlewares/checkRole";
import { catchAsync } from "@/utils";

const router = Router();

router.get("/", authGuard, catchAsync(getShifts));
router.get("/:id", authGuard, catchAsync(getShiftById));
router.post("/", authGuard, checkRole(["ADMIN"]), catchAsync(createShift));
router.patch("/:id", authGuard, checkRole(["ADMIN"]), catchAsync(updateShift));
router.delete("/:id", authGuard, checkRole(["ADMIN"]), catchAsync(deleteShift));

export default router;
