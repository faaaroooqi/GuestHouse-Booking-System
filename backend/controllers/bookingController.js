// bookingController.js
import prisma from "../prismaClient.js";
import { calculatePrice } from "../utils/calculatePrice.js";

export const createBooking = async (req, res, next) => {
  try {
    const { customerName, mobile, email, roomId, checkIn, checkOut } = req.body;

    const room = await prisma.room.findUnique({ where: { id: roomId } });
    if (!room) return res.status(404).json({ message: "Room not found" });

    const totalPrice = calculatePrice(room.pricePerNight, checkIn, checkOut);

    const booking = await prisma.booking.create({
      data: {
        customerName,
        mobile,
        email,
        checkIn: new Date(checkIn),
        checkOut: new Date(checkOut),
        totalPrice,
        roomId,
        status: "PENDING" // explicitly set, but it's the default
      }
    });

    res.status(201).json(booking);
  } catch (error) {
    next(error);
  }
};

export const getBookings = async (req, res, next) => {
  try {
    const bookings = await prisma.booking.findMany({ 
      include: { room: true, payment: true } 
    });
    res.json(bookings);
  } catch (error) {
    next(error);
  }
};

export const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(id) },
      include: {
        room: true,
        payment: true
      },
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json(booking);
  } catch (error) {
    next(error);
  }
};

export const markPaidByCash = async (req, res, next) => {
  try {
    // Only owner can mark as paid by cash
    if (req.user.role !== "OWNER") {
      return res.status(403).json({ message: "Only owner can mark as paid by cash" });
    }

    const { id } = req.params;

    // First, get the booking to know the totalPrice
    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(id) }
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Update the booking status to PAID_CASH
    const updatedBooking = await prisma.booking.update({
      where: { id: parseInt(id) },
      data: { status: "PAID_CASH" }
    });

    // Create a payment record for cash
    await prisma.payment.create({
      data: {
        bookingId: parseInt(id),
        txnRef: `CASH-${id}`,
        amount: booking.totalPrice,
        status: "SUCCESS"
      }
    });

    res.json({ message: "Booking marked as paid (cash)", updatedBooking });
  } catch (error) {
    next(error);
  }
};