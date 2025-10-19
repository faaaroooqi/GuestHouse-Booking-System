import express from "express";
import {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  checkAvailability,
} from "../controllers/roomController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { roleMiddleware } from "../middlewares/roleMiddleware.js";
import { validateInput } from "../middlewares/validateInput.js";

const router = express.Router();

// Public routes
router.get("/", getRooms);
router.get("/:id", getRoomById);
router.post("/availability", validateInput, checkAvailability);

// Admin/Owner routes
router.post("/", authenticate, roleMiddleware(["owner", "staff"]), validateInput, createRoom);
router.put("/:id", authenticate, roleMiddleware(["owner", "staff"]), updateRoom);
router.delete("/:id", authenticate, roleMiddleware(["owner"]), deleteRoom);

export default router;
