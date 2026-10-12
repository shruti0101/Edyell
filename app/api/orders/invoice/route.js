import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import { createOrderInvoicePdf } from "@/lib/invoice";
import { formatOrderNumber } from "@/lib/orderNumber";
import Order from "@/models/Order";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const orderId = searchParams.get("orderId") || "";

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return Response.json(
      { success: false, message: "Invalid order reference." },
      { status: 400 },
    );
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return Response.json(
      { success: false, message: "Please sign in to view your invoice." },
      { status: 401 },
    );
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return Response.json(
      { success: false, message: "Your session has expired. Please sign in again." },
      { status: 401 },
    );
  }

  if (
    !decoded ||
    typeof decoded !== "object" ||
    typeof decoded.userId !== "string" ||
    !mongoose.Types.ObjectId.isValid(decoded.userId)
  ) {
    return Response.json(
      { success: false, message: "Your session is invalid. Please sign in again." },
      { status: 401 },
    );
  }

  try {
    await connectDB();
    const order = await Order.findOne({
      _id: orderId,
      userId: decoded.userId,
      deletedAt: null,
    }).lean();

    if (!order) {
      return Response.json(
        { success: false, message: "Invoice not found for this order." },
        { status: 404 },
      );
    }

    const pdfBuffer = await createOrderInvoicePdf(order);
    const filename = `invoice-${formatOrderNumber(order.orderNumber ?? order._id)}.pdf`;

    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("ORDER INVOICE GET ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to generate your invoice right now." },
      { status: 500 },
    );
  }
}
