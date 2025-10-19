import express from "express";
import {
  getUsers,
  getUserById,
  updateUserRole,
  deleteUser,
} from "../controllers/userController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { roleMiddleware } from "../middlewares/roleMiddleware.js";

const router = express.Router();

// Owner only can manage users
router.get("/", authenticate, roleMiddleware(["owner"]), getUsers);
router.get("/:id", authenticate, roleMiddleware(["owner"]), getUserById);
router.put("/:id", authenticate, roleMiddleware(["owner"]), updateUserRole);
router.delete("/:id", authenticate, roleMiddleware(["owner"]), deleteUser);

export default router;
