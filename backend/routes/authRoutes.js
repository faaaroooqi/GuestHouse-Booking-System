import express from "express";
import { signup, signin, verifyEmail } from "../controllers/authController.js";
import { validateInput } from "../middlewares/validateInput.js";
import { authenticate } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Customer/Staff/Owner signup
router.post("/signup", validateInput, signup);

// Login
router.post("/signin", validateInput, signin);

// Email verification (after signup)
router.get("/verify/:token", verifyEmail);

// Example: Protected route for testing
router.get("/me", authenticate, (req, res) => {
  res.json({ user: req.user });
});

export default router;
