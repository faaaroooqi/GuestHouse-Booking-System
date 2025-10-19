import { jest } from "@jest/globals";
import request from "supertest";

jest.unstable_mockModule("../prismaClient.js", () => ({
  default: {
    booking: { findMany: jest.fn() }
  }
}));

jest.unstable_mockModule("../utils/exportToExcel.js", () => ({
  default: jest.fn(() => "report.xlsx")
}));

jest.unstable_mockModule("../utils/exportToPdf.js", () => ({
  default: jest.fn(() => "report.pdf")
}));

const { default: prisma } = await import("../prismaClient.js");
const exportToExcel = (await import("../utils/exportToExcel.js")).default;
const exportToPdf = (await import("../utils/exportToPdf.js")).default;
import app from "../server.js";

describe("Report Routes", () => {
  afterEach(() => jest.clearAllMocks());

  it("should get daily report", async () => {
    prisma.booking.findMany.mockResolvedValue([{ totalPrice: 2000 }]);

    const res = await request(app)
      .get("/api/reports/daily")
      .set("Authorization", "Bearer faketoken");

    expect(res.status).toBe(200);
    expect(res.body.totalRevenue).toBe(2000);
  });

  it("should get weekly report", async () => {
    prisma.booking.findMany.mockResolvedValue([{ totalPrice: 5000 }]);

    const res = await request(app)
      .get("/api/reports/weekly")
      .set("Authorization", "Bearer faketoken");

    expect(res.status).toBe(200);
    expect(res.body.totalRevenue).toBe(5000);
  });

  it("should export report as PDF", async () => {
    prisma.booking.findMany.mockResolvedValue([{ id: 1 }]);

    const res = await request(app)
      .get("/api/reports/export/pdf")
      .set("Authorization", "Bearer faketoken");

    expect(res.status).toBe(200);
    expect(exportToPdf).toHaveBeenCalled();
  });

  it("should export report as Excel", async () => {
    prisma.booking.findMany.mockResolvedValue([{ id: 1 }]);

    const res = await request(app)
      .get("/api/reports/export/excel")
      .set("Authorization", "Bearer faketoken");

    expect(res.status).toBe(200);
    expect(exportToExcel).toHaveBeenCalled();
  });
});
