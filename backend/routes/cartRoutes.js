import express from "express";
import { addCartItem, clearCart, getCart, updateCartItem } from "../controllers/cartController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = express.Router();
router.use(authenticate, requireRole("customer"));
router.get("/", getCart);
router.post("/items", addCartItem);
router.patch("/items/:itemId", updateCartItem);
router.delete("/", clearCart);

export default router;