// server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";

// load env
dotenv.config();

// routes
import authRoutes from "./routes/authRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import userRoutes from "./routes/userRoutes.js";

// middlewares
import { authenticate } from "./middlewares/authMiddleware.js"; // your middleware file
import { errorHandler } from "./middlewares/errorHandler.js";

const app = express();

// security middlewares
app.use(helmet()); // sets secure headers
app.use(cors({
  origin: process.env.FRONTEND_URL || "*", // tighten in prod
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// logging
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// rate limiter (basic)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 200, // limit each IP to 200 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api/", apiLimiter);

// NOTE about payment webhooks:
// Some banks require verifying signature on the raw request body.
// We'll mount a raw-body parser specifically for the webhook route in paymentRoutes
// and keep regular JSON parser for the rest of the routes.
// So we register express.json() AFTER we mount any raw handlers below (payment route will handle its own parsing if needed).

// parse JSON bodies for normal endpoints
app.use(express.json({ limit: "1mb" }));

// parse urlencoded bodies
app.use(express.urlencoded({ extended: true }));

// static (optional) - serve reports or uploaded assets
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
app.use("/reports", express.static(path.join(process.cwd(), "reports")));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/bookings", bookingRoutes);

// Payment routes: these may include a webhook that expects raw body for signature verification.
// In paymentRoutes.js you should handle parsing using express.raw for the webhook endpoint, e.g.:
// router.post('/callback', express.raw({ type: '*/*' }), handleBankCallback)
app.use("/api/payments", paymentRoutes);

app.use("/api/reports", reportRoutes);
app.use("/api/users", userRoutes);

// health check
app.get("/health", (req, res) => res.json({ status: "ok", timestamp: new Date().toISOString() }));

// catch-all 404
app.use((req, res, next) => {
  res.status(404).json({ message: "Not Found" });
});

// central error handler (must be last)
app.use(errorHandler);

// graceful shutdown & unhandled rejections
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT} [${process.env.NODE_ENV || "development"}]`);
});

process.on("unhandledRejection", (err) => {
  console.error("UNHANDLED REJECTION 💥", err);
  server.close(() => process.exit(1));
});

process.on("SIGTERM", () => {
  console.info("SIGTERM received, closing server");
  server.close(() => console.info("Server closed"));
});

// export app for tests
export default app;
