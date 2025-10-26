import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createProduct,
  getProducts,
  getProductById,
} from "../controller/productController.js";

const router = express.Router();

// Public - view products
router.get("/", getProducts);

// Get single product
router.get("/:id", getProductById);

// Seller only - add product
// TEMP: bypass role check to verify auth + controller
router.post("/", protect, createProduct);

export default router;
