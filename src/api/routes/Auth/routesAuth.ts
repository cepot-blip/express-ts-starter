import { Router } from "express";
import rateLimit from "express-rate-limit";
import { register, login, me, updateMe } from "@/api/controllers/Auth";
import authGuard from "@/api/middlewares/authGuard";
import { catchAsync } from "@/utils";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: "Too many login attempts, please try again after 15 minutes",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/register", catchAsync(register));
router.post("/login", loginLimiter, catchAsync(login));
router.get("/me", authGuard, catchAsync(me));
router.patch("/me", authGuard, catchAsync(updateMe));

export default router;
