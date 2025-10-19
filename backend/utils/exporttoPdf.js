import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";

export const exportToPdf = async (bookings) => {
  const filePath = path.join(process.cwd(), "reports", `Bookings_${Date.now()}.pdf`);
  const doc = new PDFDocument();

  doc.pipe(fs.createWriteStream(filePath));
  doc.fontSize(20).text("Guest House Booking Report", { align: "center" });
  doc.moveDown();

  bookings.forEach((b) => {
    doc.fontSize(12).text(
      `Booking ID: ${b.id} | Customer: ${b.customerName} | Email: ${b.email} | Room: ${b.roomId} | Price: ${b.totalPrice} | Status: ${b.paymentStatus}`
    );
    doc.moveDown();
  });

  doc.end();
  return filePath;
};
