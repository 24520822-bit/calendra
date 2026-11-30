import { Router } from "express";

import appointmentRoutes from "./appointment.routes";
import authRoutes from "./auth.routes";
import customerRoutes from "./customer.routes";
import staffRoutes from "./staff.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/customers", customerRoutes);
router.use("/staff", staffRoutes);
router.use("/appointments", appointmentRoutes);

export default router;
