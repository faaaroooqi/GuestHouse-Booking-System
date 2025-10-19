import express from "express";
import {
  createBooking,
  getBookings,
  getBookingById,
  markPaidByCash,
} from "../controllers/bookingController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { roleMiddleware } from "../middlewares/roleMiddleware.js";
import { validateInput } from "../middlewares/validateInput.js";

const router = express.Router();

// Customer creates booking
router.post("/", validateInput, createBooking);

// View my bookings
router.get("/", authenticate, getBookings);

// Get single booking
router.get("/:id", authenticate, getBookingById);

// Owner only: manual cash approval
router.patch("/:id/cash", authenticate, roleMiddleware(["owner"]), markPaidByCash);

export default router;
