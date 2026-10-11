import express from "express";
import {
  placeOrder,
  getRestaurantOrders,
  getCustomerOrders,
  updateOrderStatus,
  getAllOrders,
  getOrderById,
  deleteOrder,
} from "../controllers/orderController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.post("/", authenticate, requireRole("customer"), placeOrder);
router.get("/restaurant/:restaurantId", authenticate, requireRole("restaurant_owner", "admin"), getRestaurantOrders);
router.get("/customer/:customerId", authenticate, requireRole("customer", "admin"), getCustomerOrders);
router.get("/all", authenticate, requireRole("admin"), getAllOrders);
router.get("/single/:id", authenticate, requireRole("customer", "restaurant_owner", "admin"), getOrderById);
router.put("/:id/status", authenticate, requireRole("restaurant_owner", "admin"), updateOrderStatus);
router.delete("/:id", authenticate, requireRole("admin"), deleteOrder);

export default router;
