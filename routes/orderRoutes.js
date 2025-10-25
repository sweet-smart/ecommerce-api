import express from "express";
import {
  createOrder,
  getAllOrders,
  getUserOrders,
} from "../controller/orderController.js";
import { protect } from "../middleware/authMiddleware.js";
// use named import since roleMiddleware.js doesn't export default
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/", protect, createOrder);
router.get("/", protect, authorize("admin", "seller"), getAllOrders);
router.get("/my-orders", protect, getUserOrders);

export default router;
