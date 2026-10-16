import PDFDocument from "pdfkit";
import { formatOrderNumber } from "@/lib/orderNumber";
import path from "path";
import { fileURLToPath } from "url";
import axios from "axios";
function formatCurrency(paise, currency = "INR") {
  const amount = Number(paise);
  if (!Number.isFinite(amount)) return "₹0.00";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount / 100);
}

function formatInvoiceDate(value) {
  
  if (!value) return "Not available";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export async function createOrderInvoicePdf(order) {
  const doc = new PDFDocument({
    size: "A4",
    margin: 36,
    layout: "portrait",
  });

  const chunks = [];

  return new Promise(async(resolve, reject) => {
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const orderNumber = formatOrderNumber(order.orderNumber ?? order._id);
    const items = Array.isArray(order.items) ? order.items : [];
    const subtotal = Number(order.subtotalPaise || 0);

    const discount = Number(order.discountPaise || 0);
    const total = Number(order.totalPaise || 0);
    const customer = order.customer || {};
    const shippingAddress = order.shippingAddress || {};

    const paymentGateway = (order.payment?.gateway || "razorpay").replace(
      /^razorpay$/i,
      "Razorpay",
    );
    const paymentStatus = {
      payment_pending: "Payment pending",
      paid: "Paid",
      payment_failed: "Payment failed",
    }[order.status] || "Not available";



    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);

    // Logo location:
    // /public/edyell-logoo.png

    const logoUrl =
      "https://res.cloudinary.com/jyio7x6m/image/upload/v1792143495/invoice.png";

    try {
      const response = await axios.get(logoUrl, {
        responseType: "arraybuffer",
      });

      const logoBuffer = Buffer.from(response.data);

      doc.image(logoBuffer, 40, 32, {
        width: 130,
      });
    } catch (error) {
      console.error("Unable to load Edyell logo:", error);

      // Fallback if logo cannot be loaded
      doc
        .fillColor("#111111")
        .fontSize(28)
        .font("Helvetica-Bold")
        .text("EDYELL", 40, 32);
    }

    doc.fillColor("#111111");


    doc
      .fontSize(12)
      .font("Helvetica-Bold")
      .text("FENMAN TECHNOLOGIES PVT LTD.", 330, 42, {
        align: "right",
        width: 250,
      });

    doc.fontSize(10).font("Helvetica").fillColor("#222222");

    doc.text("184 - Ground Floor, G Block,", 370, 68, {
      align: "right",
      width: 200,
    });

    doc.text("Sector 63 Noida, Uttar Pradesh,", 370, 80, {
      align: "right",
      width: 200,
    });



    doc.text("201309", 370, 92, {
      align: "right",
      width: 200,
    });

    doc.text("GST : 09AAECF4000A1ZF", 370, 104, {
      align: "right",
      width: 200,
    });
















    doc.moveTo(40, 138).lineTo(560, 138).strokeColor("#111111").stroke();

    // ============================================
    // INVOICE DETAILS
    // ============================================

  
    // ============================================
    // INVOICE DETAILS - CUSTOMER ADDRESS
    // ============================================

    doc
      .fontSize(18)
      .font("Helvetica-Bold")
      .fillColor("#111111")
      .text("INVOICE", 40, 160);

    doc.fontSize(10).font("Helvetica").fillColor("#111111");

    const addressX = 40;
    const addressWidth = 280;
    const addressLineGap = 2;
    let addressY = 210;

    const addressFields = [
      customer.name,
      shippingAddress.addressLine1,
      shippingAddress.addressLine2,
      [
        shippingAddress.city,
        shippingAddress.state,
        shippingAddress.postalCode,
      ]
        .filter(Boolean)
        .join(", "),
      shippingAddress.country,
    ];

    addressFields.forEach((field) => {
      const value = String(field || "").trim();

      if (!value) return;

      doc.text(value, addressX, addressY, {
        width: addressWidth,
        lineGap: addressLineGap,
      });

      const textHeight = doc.heightOfString(value, {
        width: addressWidth,
        lineGap: addressLineGap,
      });

      addressY += textHeight + 2;
    });


    // ============================================
    // ORDER INFORMATION
    // ============================================

    doc
      .fontSize(10)
      .font("Helvetica-Bold")
      .text("Order Number: ", 390, 190, {
        width: 120,
        align: "left",
      });

    doc
      .fontSize(10)
      .font("Helvetica")
      .text(orderNumber.replace("#", ""), 500, 190, {
        align: "right",
        width: 60,
      });

    doc
      .fontSize(10)
      .font("Helvetica-Bold")
      .text("Order Date:", 390, 210, {
        width: 120,
        align: "left",
      });

    doc
      .fontSize(10)
      .font("Helvetica")
      .text(formatInvoiceDate(order.createdAt), 500, 210, {
        align: "right",
        width: 60,
      });

    doc
      .fontSize(10)
      .font("Helvetica-Bold")
      .text("Payment Gateway:", 390, 230, {
        width: 120,
        align: "left",
      });

    doc
      .fontSize(10)
      .font("Helvetica")
      .text(paymentGateway, 500, 230, {
        align: "right",
        width: 60,
      });

    doc
      .fontSize(10)
      .font("Helvetica-Bold")
      .text("Payment Status:", 390, 250, {
        width: 120,
        align: "left",
      });

    doc
      .fontSize(10)
      .font("Helvetica")
      .text(paymentStatus, 500, 250, {
        align: "right",
        width: 60,
      });




    // ============================================
    // PRODUCT TABLE
    // ============================================

    const tableTop = 320;

    doc.fillColor("#111111").fillOpacity(1);

    doc.rect(40, tableTop, 520, 26).fill();

    doc.fillColor("#ffffff");

    doc.fontSize(11).font("Helvetica-Bold");

    doc.text("Product", 52, tableTop + 7, {
      width: 360,
    });

    doc.text("Quantity", 420, tableTop + 7, {
      width: 60,
      align: "center",
    });



    doc.text("Price", 500, tableTop + 7, {
      width: 50,
      align: "right",
    });

    let y = tableTop + 36;

    items.forEach((item) => {
      const itemName = item.name || "Product";
      const quantity = Number(item.quantity || 0);

      const unitPrice = Number(
        item.unitPricePaise || item.lineTotalPaise || 0,
      );

      const lineTotal = Number(
        item.lineTotalPaise || unitPrice * quantity,
      );

      doc.fillColor("#111111");

      doc.fontSize(10).font("Helvetica");

      const nameHeight = doc.heightOfString(itemName, {
        width: 260,
        lineGap: 3,
      });

      const rowHeight = Math.max(22, nameHeight + 12);

      doc.text(itemName, 52, y, {
        width: 260,
        lineGap: 3,
      });

      doc.text(String(quantity), 430, y + 6, {
        align: "center",
        width: 40,
      });

      doc.text(
        formatCurrency(lineTotal, order.currency || "INR"),
        500,
        y + 6,
        {
          align: "right",
          width: 50,
        },
      );

      y += rowHeight + 10;

      if (item.sku || item.productId) {
        doc.fontSize(9).fillColor("#666666");

        doc.text(
          `SKU: ${item.sku || item.productId || "N/A"}`,
          52,
          y - 8,
          {
            width: 220,
          },
        );
      }

      if (item.weight || item.weightKg) {
        doc.fontSize(9).fillColor("#666666");

        doc.text(
          `Weight: ${item.weight || item.weightKg}`,
          52,
          y - 8,
          {
            width: 220,
          },
        );
      }

      y += 12;
    });

    // ============================================
    // SUMMARY
    // ============================================

    doc
      .moveTo(40, y + 10)
      .lineTo(560, y + 10)
      .strokeColor("#d0d0d0")
      .stroke();

    const summaryStartY = y + 20;

    doc.fontSize(10).font("Helvetica");

    doc.text("Subtotal", 430, summaryStartY, {
      width: 60,
      align: "left",
    });

    doc.text(
      formatCurrency(subtotal, order.currency || "INR"),
      500,
      summaryStartY,
      {
        align: "right",
        width: 60,
      },
    );

    doc.text("Discount", 430, summaryStartY + 18, {
      width: 60,
      align: "left",
    });

    doc.text(
      `-${formatCurrency(discount, order.currency || "INR")}`,
      500,
      summaryStartY + 18,
      {
        align: "right",
        width: 60,
      },
    );

    doc
      .moveTo(430, summaryStartY + 34)
      .lineTo(560, summaryStartY + 34)
      .strokeColor("#111111")
      .stroke();

    doc.fontSize(12).font("Helvetica-Bold");

    doc.text("Total", 430, summaryStartY + 42, {
      width: 60,
      align: "left",
    });

    doc.text(
      formatCurrency(total, order.currency || "INR"),
      500,
      summaryStartY + 42,
      {
        align: "right",
        width: 60,
      },
    );

    doc.end();
  });
}