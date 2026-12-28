import { Router } from "express";
import {
  dashboard, orders, customers, partners, assignPartner, updateOrderStatus
} from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/roles.js";

const router = Router();
router.use(protect, adminOnly);

router.get("/dashboard", dashboard);
router.get("/orders", orders);
router.get("/customers", customers);
router.get("/partners", partners);
router.patch("/orders/:id/assign", assignPartner);
router.patch("/orders/:id/status", updateOrderStatus);

export default router;