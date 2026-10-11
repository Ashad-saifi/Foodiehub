import express from "express";
import {
  registerUser,
  registerRestaurantOwner,
  loginUser,
  getAllUsers,
  deleteUser,
} from "../controllers/userController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/register-owner", registerRestaurantOwner);
router.post("/login", loginUser);
router.get("/all", authenticate, requireRole("admin"), getAllUsers);
router.delete("/:id", authenticate, requireRole("admin"), deleteUser);

export default router;