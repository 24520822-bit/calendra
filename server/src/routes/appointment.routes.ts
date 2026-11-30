import { Router } from "express";

import * as appointments from "../controllers/appointment.controller";
import { requireAuth } from "../middlewares/auth.middleware";

const router = Router();

router.use(requireAuth);
router.get("/", appointments.listAppointments);
router.post("/", appointments.createAppointment);
router.get("/:id", appointments.getAppointment);
router.put("/:id", appointments.updateAppointment);
router.delete("/:id", appointments.cancelAppointment);
router.patch("/:id/status", appointments.transitionAppointment);

export default router;
