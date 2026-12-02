import { Router } from "express";

import * as staff from "../controllers/staff.controller";
import { requireAdmin, requireAuth } from "../middlewares/auth.middleware";

const router = Router();

router.use(requireAuth);
router.get("/", staff.listStaff);
router.post("/", staff.createStaff);
router.delete("/:id", requireAdmin, staff.deleteStaff);

export default router;
