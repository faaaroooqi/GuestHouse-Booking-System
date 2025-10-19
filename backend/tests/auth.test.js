import request from "supertest";
import app from "../server.js";

describe("AuthController Tests", () => {
  it("should reject signup with short password", async () => {
    const res = await request(app)
      .post("/api/auth/signup")
      .send({ name: "Test", email: "test@example.com", password: "123" });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Password must be at least 8 characters long");
  });
});
