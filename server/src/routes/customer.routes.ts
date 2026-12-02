import { Router } from "express";

import * as customers from "../controllers/customer.controller";
import { requireAdmin, requireAuth } from "../middlewares/auth.middleware";

const router = Router();

router.use(requireAuth);
router.get("/", customers.listCustomers);
router.post("/", customers.createCustomer);
router.get("/:id/appointments", customers.listCustomerAppointments);
router.get("/:id", customers.getCustomer);
router.put("/:id", customers.updateCustomer);
router.delete("/:id", requireAdmin, customers.deleteCustomer);

export default router;
