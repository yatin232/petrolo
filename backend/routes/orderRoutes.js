import { Router } from "express";
import {
  createOrder, listMyOrders, getOrder, tracking, cancelOrder, claimOrder, updateStatus
} from "../controllers/orderController.js";
import { protect } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roles.js";

const router = Router();

router.use(protect);
router.post("/", requireRole("customer"), createOrder);
router.get("/", listMyOrders);
router.get("/:id/tracking", tracking);
router.patch("/:id/cancel", requireRole("customer"), cancelOrder);
router.patch("/:id/claim", requireRole("partner"), claimOrder);
router.get("/:id", getOrder);
router.patch("/:id/status", requireRole("admin", "partner"), updateStatus);

export default router;