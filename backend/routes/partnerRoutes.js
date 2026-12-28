import { Router } from "express";
import {
  listPartners, myPartner, setAvailability, setLocation, myOrders, availableOrders
} from "../controllers/partnerController.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly, partnerOnly } from "../middleware/roles.js";

const router = Router();

router.get("/", protect, adminOnly, listPartners);
router.get("/me", protect, partnerOnly, myPartner);
router.patch("/availability", protect, partnerOnly, setAvailability);
router.patch("/location", protect, partnerOnly, setLocation);
router.get("/orders/available", protect, partnerOnly, availableOrders);
router.get("/orders", protect, partnerOnly, myOrders);

export default router;