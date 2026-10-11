import express from "express";
import {
  getRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
} from "../controllers/restaurantController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.get("/", getRestaurants);
router.get("/:id", getRestaurantById);
router.post("/", authenticate, requireRole("admin"), createRestaurant);
router.put("/:id", authenticate, requireRole("restaurant_owner", "admin"), updateRestaurant);
router.delete("/:id", authenticate, requireRole("restaurant_owner", "admin"), deleteRestaurant);

export default router;