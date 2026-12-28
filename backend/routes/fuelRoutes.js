import { Router } from "express";
import { listFuels, getFuel, createFuel, updateFuel, deleteFuel } from "../controllers/fuelController.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/roles.js";

const router = Router();
router.get("/", listFuels);
router.get("/:id", getFuel);
router.post("/", protect, adminOnly, createFuel);
router.put("/:id", protect, adminOnly, updateFuel);
router.delete("/:id", protect, adminOnly, deleteFuel);
export default router;