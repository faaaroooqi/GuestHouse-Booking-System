import express from "express";
import {
  getDailyReport,
  getWeeklyReport,
  getMonthlyReport,
  exportReportPDF,
  exportReportExcel,
} from "../controllers/reportController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { roleMiddleware } from "../middlewares/roleMiddleware.js";

const router = express.Router();

// Only owner can access reports
router.get("/daily", authenticate, roleMiddleware(["owner"]), getDailyReport);
router.get("/weekly", authenticate, roleMiddleware(["owner"]), getWeeklyReport);
router.get("/monthly", authenticate, roleMiddleware(["owner"]), getMonthlyReport);

// Export
router.get("/export/pdf", authenticate, roleMiddleware(["owner"]), exportReportPDF);
router.get("/export/excel", authenticate, roleMiddleware(["owner"]), exportReportExcel);

export default router;
