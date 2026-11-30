import { Router } from "express";

import * as staff from "../controllers/staff.controller";
import { requireAuth } from "../middlewares/auth.middleware";

const router = Router();

router.use(requireAuth);
router.get("/", staff.listStaff);
router.post("/", staff.createStaff);

export default router;
