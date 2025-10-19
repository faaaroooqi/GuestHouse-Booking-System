// paymentController.js
import prisma from "../prismaClient.js";
import { initiatePayment, verifyPayment } from "../services/paymentService.js";

export const startPayment = async (req, res, next) => {
  try {
    const { bookingId } = req.body;

    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const paymentUrl = await initiatePayment(booking);

    res.json({ redirectUrl: paymentUrl });
  } catch (error) {
    next(error);
  }
};

export const paymentCallback = async (req, res, next) => {
  try {
    const { txn_id, status, amount, bookingId } = req.body;

    const verified = verifyPayment(req.body);
    if (!verified) return res.status(400).json({ message: "Invalid payment signature" });

    // Create payment record
    await prisma.payment.create({
      data: { 
        bookingId: parseInt(bookingId), 
        txnRef: txn_id, 
        amount: parseFloat(amount), 
        status: status === "SUCCESS" ? "SUCCESS" : "FAILED" 
      }
    });

    if (status === "SUCCESS") {
      await prisma.booking.update({
        where: { id: parseInt(bookingId) },
        data: { status: "PAID_ONLINE" }
      });
    } else {
      // If payment failed, we can set the booking status to FAILED? Or leave it as PENDING?
      // The requirement doesn't specify. Let's set it to FAILED.
      await prisma.booking.update({
        where: { id: parseInt(bookingId) },
        data: { status: "FAILED" }
      });
    }

    res.json({ message: "Payment processed successfully" });
  } catch (error) {
    next(error);
  }
};