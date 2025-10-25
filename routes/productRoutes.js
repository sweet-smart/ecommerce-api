import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { restrictTo } from "../middleware/roleMiddleware.js";
import {
  createProduct,
  getProducts,
} from "../controller/productController.js";

const router = express.Router();

// Public - view products
router.get("/", getProducts);

// Seller only - add product
router.post("/", protect, restrictTo("seller"), createProduct);

export default router;
