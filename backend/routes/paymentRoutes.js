import { Router } from "express";
import { createPayment, getPayment } from "../controllers/paymentController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);
router.post("/", createPayment);
router.get("/:orderId", getPayment);
export default router;