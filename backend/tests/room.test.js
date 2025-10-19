import request from "supertest";
import app from "../server.js";
import jwt from "jsonwebtoken";

const token = jwt.sign(
  { id: "12345", role: "owner" },
  process.env.JWT_SECRET || "testsecret",
  { expiresIn: "1h" }
);

describe("RoomController Tests", () => {
  it("should create a room", async () => {
    const res = await request(app)
      .post("/api/rooms")
      .set("Authorization", `Bearer ${token}`)
      .send({ type: "Deluxe", pricePerNight: 5000, facilities: "WiFi, AC" });

    expect(res.statusCode).toBe(201);
    expect(res.body.type).toBe("Deluxe");
  });
});
