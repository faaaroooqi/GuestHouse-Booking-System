import nodemailer from "nodemailer";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

const transporter = nodemailer.createTransport({
  service: "gmail", // Or SMTP provider
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

export const sendVerificationEmail = async (user) => {
  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "1d" });

  const verificationLink = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

  await transporter.sendMail({
    from: `"Guest House" <${process.env.EMAIL_USER}>`,
    to: user.email,
    subject: "Verify Your Email - Guest House",
    html: `<p>Welcome ${user.name},</p>
           <p>Please verify your email by clicking below:</p>
           <a href="${verificationLink}">Verify Email</a>`
  });
};
