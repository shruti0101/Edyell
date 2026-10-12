import mongoose from "mongoose";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return Response.json(
      { success: false, message: "Please sign in to view your orders." },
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
    const orders = await Order.find({ userId: decoded.userId, deletedAt: null })
      .select(
        "orderNumber customer shippingAddress items currency subtotalPaise discountPaise couponCode totalPaise status payment createdAt",
      )
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const ordersWithInvoice = orders.map((order) => ({
      ...order,
      invoiceUrl: `/api/orders/invoice?orderId=${order._id.toString()}`,
    }));

    return Response.json({ success: true, orders: ordersWithInvoice });
  } catch (error) {
    console.error("ACCOUNT ORDERS GET ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to load your orders right now." },
      { status: 500 },
    );
  }
}
