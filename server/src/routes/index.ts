import { Router } from "express";

import authRoutes from "./auth.routes";
import customerRoutes from "./customer.routes";
import staffRoutes from "./staff.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/customers", customerRoutes);
router.use("/staff", staffRoutes);

export default router;
