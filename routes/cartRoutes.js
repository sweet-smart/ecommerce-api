// routes/cartRoutes.js
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  addToCart,
  getCart,
  updateCartItem,
  clearCart,
} from "../controller/cartController.js";

const router = express.Router();

router.post("/", protect, addToCart); // POST /api/cart
router.get("/", protect, getCart); // GET /api/cart
router.put("/:itemId", protect, updateCartItem); // update qty for cart item
router.delete("/", protect, clearCart); // clear cart

export default router;
