// reportController.js
import prisma from "../prismaClient.js";
import { exportToExcel } from "../utils/exportToExcel.js";
import { exportToPdf } from "../utils/exportToPdf.js";

// ===== Helper to calculate report =====
const generateReport = async (period) => {
  let startDate;

  if (period === "daily") {
    startDate = new Date(new Date().setHours(0, 0, 0, 0));
  } else if (period === "weekly") {
    startDate = new Date(new Date().setDate(new Date().getDate() - 7));
  } else if (period === "monthly") {
    startDate = new Date(new Date().setMonth(new Date().getMonth() - 1));
  }

  const bookings = await prisma.booking.findMany({
    where: {
      status: { in: ["PAID_ONLINE", "PAID_CASH"] },
      createdAt: { gte: startDate }
    }
  });

  const totalRevenue = bookings.reduce((sum, b) => sum + b.totalPrice, 0);

  return { period, totalRevenue, bookings };
};

// ===== Controller Functions =====
export const getDailyReport = async (req, res, next) => {
  try {
    const report = await generateReport("daily");
    res.json(report);
  } catch (error) {
    next(error);
  }
};

export const getWeeklyReport = async (req, res, next) => {
  try {
    const report = await generateReport("weekly");
    res.json(report);
  } catch (error) {
    next(error);
  }
};

export const getMonthlyReport = async (req, res, next) => {
  try {
    const report = await generateReport("monthly");
    res.json(report);
  } catch (error) {
    next(error);
  }
};

// ===== Export Functions =====
export const exportReportPDF = async (req, res, next) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { status: { in: ["PAID_ONLINE", "PAID_CASH"] } }
    });

    const file = await exportToPdf(bookings);
    res.download(file);
  } catch (error) {
    next(error);
  }
};

export const exportReportExcel = async (req, res, next) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { status: { in: ["PAID_ONLINE", "PAID_CASH"] } }
    });

    const file = await exportToExcel(bookings);
    res.download(file);
  } catch (error) {
    next(error);
  }
};