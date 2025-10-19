import express from "express";
import {
  startPayment,
  paymentCallback,
} from "../controllers/paymentController.js";
import { authenticate } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Customer initiates payment after booking
router.post("/initiate/:bookingId", authenticate, startPayment);

// Bank webhook callback (payment gateway → server)
router.post("/callback", paymentCallback);

export default router;
