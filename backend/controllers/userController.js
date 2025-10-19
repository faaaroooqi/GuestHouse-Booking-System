// userController.js
import prisma from "../prismaClient.js";
import bcrypt from "bcryptjs";

export const getUsers = async (req, res, next) => {
  try {
    // Only owner can get users? Or staff can too? We'll let only owner.
    if (req.user.role !== "OWNER") {
      return res.status(403).json({ message: "Only owner can access this resource" });
    }

    const users = await prisma.user.findMany({ 
      select: { id: true, name: true, email: true, role: true } 
    });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({ message: "Only owner can access this resource" });
    }

    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      select: { id: true, name: true, email: true, role: true }
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req, res, next) => {
  try {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({ message: "Only owner can create users" });
    }

    const { name, email, password, role } = req.body;

    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters long" });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, role: role || "STAFF" }
    });

    // Do not send the password
    const { password: _, ...userWithoutPassword } = user;

    res.status(201).json(userWithoutPassword);
  } catch (error) {
    next(error);
  }
};

export const updateUserRole = async (req, res, next) => {
  try {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({ message: "Only owner can update user roles" });
    }

    const { id } = req.params;
    const { role } = req.body;

    const user = await prisma.user.update({ 
      where: { id: parseInt(id) }, 
      data: { role },
      select: { id: true, name: true, email: true, role: true }
    });
    res.json(user);
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({ message: "Only owner can delete users" });
    }

    const { id } = req.params;
    await prisma.user.delete({ where: { id: parseInt(id) } });
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    next(error);
  }
};