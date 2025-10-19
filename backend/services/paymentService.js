export const initiatePayment = async (booking) => {
  // Normally you’d call Meezan / UBL API here
  // Returning dummy redirect URL
  return `https://bankgateway.com/checkout?bookingId=${booking.id}&amount=${booking.totalPrice}`;
};

export const verifyPayment = (data) => {
  // Signature verification would be added here
  // For now, mock verification
  return data && data.txn_id && data.status;
};
