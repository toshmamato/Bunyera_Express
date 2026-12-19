import { Router } from "express";
import {
  createOrder, getOrders, getOrderByCode, updateOrderStatus,
  demoPayOrder, getOrderById
} from "../controllers/orderController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = Router();
router.post("/", protect, createOrder);
router.get("/", protect, getOrders);
router.get("/id/:id", protect, getOrderById);
router.post("/:id/demo-pay", protect, demoPayOrder);
router.get("/:code", getOrderByCode);
router.patch("/:id/status", protect, adminOnly, updateOrderStatus);
export default router;
