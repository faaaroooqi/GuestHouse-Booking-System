import ExcelJS from "exceljs";
import path from "path";

export const exportToExcel = async (bookings) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Bookings Report");

  worksheet.columns = [
    { header: "Booking ID", key: "id", width: 10 },
    { header: "Customer Name", key: "customerName", width: 25 },
    { header: "Email", key: "email", width: 25 },
    { header: "Room ID", key: "roomId", width: 10 },
    { header: "Check-In", key: "checkIn", width: 20 },
    { header: "Check-Out", key: "checkOut", width: 20 },
    { header: "Total Price", key: "totalPrice", width: 15 },
    { header: "Payment Status", key: "paymentStatus", width: 15 }
  ];

  bookings.forEach((b) => worksheet.addRow(b));

  const filePath = path.join(process.cwd(), "reports", `Bookings_${Date.now()}.xlsx`);
  await workbook.xlsx.writeFile(filePath);

  return filePath;
};
