// routes/cartRoutes.js
import express from "express";
import {
  getCart,
  addToCart,
  clearCart,
} from "../controller/cartController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getCart);
router.post("/add", protect, addToCart);
router.delete("/clear", protect, clearCart);

export default router;
