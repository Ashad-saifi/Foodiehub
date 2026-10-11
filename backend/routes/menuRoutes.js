import express from "express";
import {
  getMenuByRestaurant,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from "../controllers/menuController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.get("/restaurant/:restaurantId", getMenuByRestaurant);
router.post("/", authenticate, requireRole("restaurant_owner", "admin"), addMenuItem);
router.put("/:id", authenticate, requireRole("restaurant_owner", "admin"), updateMenuItem);
router.delete("/:id", authenticate, requireRole("restaurant_owner", "admin"), deleteMenuItem);

export default router;
