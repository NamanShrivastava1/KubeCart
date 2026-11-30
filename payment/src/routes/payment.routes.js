import express from "express";

import {
  createOrderController,
  verifyOrderController,
} from "../controllers/payment.controller.js";

import { authenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/create/order", authenticateUser, createOrderController);

router.post("/verify/order", authenticateUser, verifyOrderController);

export default router;
