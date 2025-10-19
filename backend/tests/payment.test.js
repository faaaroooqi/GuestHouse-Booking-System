import { jest } from "@jest/globals";
import request from "supertest";

jest.unstable_mockModule("../prismaClient.js", () => ({
  default: {
    booking: { findUnique: jest.fn(), update: jest.fn() },
    payment: { create: jest.fn() }
  }
}));

jest.unstable_mockModule("../services/paymentService.js", () => ({
  initiatePayment: jest.fn(() => "http://fake-payment.com/checkout"),
  verifyPayment: jest.fn(() => true)
}));

const { default: prisma } = await import("../prismaClient.js");
const { initiatePayment, verifyPayment } = await import("../services/paymentService.js");
import app from "../server.js";

describe("Payment Routes", () => {
  afterEach(() => jest.clearAllMocks());

  it("should initiate a payment successfully", async () => {
    prisma.booking.findUnique.mockResolvedValue({ id: 1, totalPrice: 5000 });

    const res = await request(app)
      .post("/api/payments/initiate/1")
      .set("Authorization", "Bearer faketoken");

    expect(res.status).toBe(200);
    expect(res.body.redirectUrl).toBe("http://fake-payment.com/checkout");
    expect(initiatePayment).toHaveBeenCalled();
  });

  it("should return 404 if booking not found", async () => {
    prisma.booking.findUnique.mockResolvedValue(null);

    const res = await request(app)
      .post("/api/payments/initiate/999")
      .set("Authorization", "Bearer faketoken");

    expect(res.status).toBe(404);
    expect(res.body.message).toBe("Booking not found");
  });

  it("should process payment callback", async () => {
    verifyPayment.mockReturnValue(true);
    prisma.payment.create.mockResolvedValue({ id: 1 });
    prisma.booking.update.mockResolvedValue({ id: 1, paymentStatus: "Paid" });

    const res = await request(app)
      .post("/api/payments/callback")
      .send({ txn_id: "TX123", status: "SUCCESS", amount: 5000, bookingId: 1 });

    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Payment processed successfully");
    expect(prisma.payment.create).toHaveBeenCalled();
    expect(prisma.booking.update).toHaveBeenCalled();
  });
});
