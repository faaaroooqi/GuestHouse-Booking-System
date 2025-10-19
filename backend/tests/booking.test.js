import request from "supertest";
import app from "../server.js";
import jwt from "jsonwebtoken";

const token = jwt.sign(
  { id: "12345", role: "owner" },
  process.env.JWT_SECRET || "testsecret",
  { expiresIn: "1h" }
);

describe("BookingController Tests", () => {
  let roomId;

  beforeAll(async () => {
    const roomRes = await request(app)
      .post("/api/rooms")
      .set("Authorization", `Bearer ${token}`)
      .send({ type: "Deluxe", pricePerNight: 5000, facilities: "WiFi, AC" });

    expect(roomRes.statusCode).toBe(201);
    roomId = roomRes.body.id;
  });

  it("should create a booking", async () => {
    const res = await request(app)
      .post("/api/bookings")
      .send({
        customerName: "Ali",
        mobile: "03001234567",
        email: "ali@example.com",
        roomId,
        checkIn: "2025-10-10",
        checkOut: "2025-10-12"
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.customerName).toBe("Ali");
    expect(res.body.roomId).toBe(roomId);
  });
});
