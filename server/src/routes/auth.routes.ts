import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import { getCurrentUser, loginUser } from "../controllers/auth.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { AppError } from "../utils/app-error";

const router = Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(new AppError(429, "TOO_MANY_REQUESTS", "Too many login attempts"));
  },
});

router.post("/login", loginLimiter, loginUser);
router.get("/me", requireAuth, getCurrentUser);

export default router;
