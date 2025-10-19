export const calculatePrice = (pricePerNight, checkIn, checkOut) => {
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  const nights = (checkOutDate - checkInDate) / (1000 * 60 * 60 * 24);
  return pricePerNight * nights;
};