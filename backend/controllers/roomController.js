import prisma from "../prismaClient.js";

export const createRoom = async (req, res, next) => {
  try {
    const { type, pricePerNight, facilities } = req.body;
    const room = await prisma.room.create({ data: { type, pricePerNight, facilities } });
    res.status(201).json(room);
  } catch (error) {
    next(error);
  }
};

export const getRooms = async (req, res, next) => {
  try {
    const rooms = await prisma.room.findMany();
    res.json(rooms);
  } catch (error) {
    next(error);
  }
};

export const getRoomById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const room = await prisma.room.findUnique({
      where: { id: parseInt(id) },
      include: {
        bookings: true, // optional: if you want to also show related bookings
      },
    });

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json(room);
  } catch (error) {
    next(error);
  }
};

export const checkAvailability = async (req, res, next) => {
  try {
    const { checkIn, checkOut } = req.query;

    const availableRooms = await prisma.room.findMany({
      where: {
        bookings: {
          none: {
            AND: [
              { 
                OR: [
                  { status: { not: "CANCELLED" } },
                  { status: { not: "FAILED" } }
                ]
              },
              {
                OR: [
                  { checkIn: { lte: new Date(checkOut) } },
                  { checkOut: { gte: new Date(checkIn) } }
                ]
              }
            ]
          }
        }
      }
    });

    res.json(availableRooms);
  } catch (error) {
    next(error);
  }
};

export const updateRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = req.body;
    const room = await prisma.room.update({ where: { id: parseInt(id) }, data });
    res.json(room);
  } catch (error) {
    next(error);
  }
};

export const deleteRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.room.delete({ where: { id: parseInt(id) } });
    res.json({ message: "Room deleted successfully" });
  } catch (error) {
    next(error);
  }
};
