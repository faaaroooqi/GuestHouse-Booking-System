import { jest } from "@jest/globals";
import request from "supertest";

jest.unstable_mockModule("../prismaClient.js", () => ({
  default: {
    user: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn()
    }
  }
}));

const { default: prisma } = await import("../prismaClient.js");
import app from "../server.js";

describe("User Routes", () => {
  afterEach(() => jest.clearAllMocks());

  it("should fetch all users", async () => {
    prisma.user.findMany.mockResolvedValue([{ id: 1, name: "Bilal", email: "test@test.com" }]);

    const res = await request(app)
      .get("/api/users")
      .set("Authorization", "Bearer faketoken");

    expect(res.status).toBe(200);
    expect(res.body[0].name).toBe("Bilal");
  });

  it("should fetch a user by id", async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1, name: "Bilal" });

    const res = await request(app)
      .get("/api/users/1")
      .set("Authorization", "Bearer faketoken");

    expect(res.status).toBe(200);
    expect(res.body.name).toBe("Bilal");
  });

  it("should return 404 if user not found", async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    const res = await request(app)
      .get("/api/users/999")
      .set("Authorization", "Bearer faketoken");

    expect(res.status).toBe(404);
    expect(res.body.message).toBe("User not found");
  });

  it("should update a user role", async () => {
    prisma.user.update.mockResolvedValue({ id: 1, role: "admin" });

    const res = await request(app)
      .put("/api/users/1")
      .set("Authorization", "Bearer faketoken")
      .send({ role: "admin" });

    expect(res.status).toBe(200);
    expect(res.body.role).toBe("admin");
  });

  it("should delete a user", async () => {
    prisma.user.delete.mockResolvedValue({ id: 1 });

    const res = await request(app)
      .delete("/api/users/1")
      .set("Authorization", "Bearer faketoken");

    expect(res.status).toBe(200);
    expect(res.body.message).toBe("User deleted successfully");
  });
});
