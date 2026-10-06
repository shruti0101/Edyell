import mongoose from "mongoose";
import { requireAdmin } from "@/lib/adminAuth";
import Order from "@/models/Order";

const ORDER_STATUSES = ["payment_pending", "paid", "payment_failed"];

export async function GET(request) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return Response.json(
        { success: false, message: "Administrator access is required." },
        { status: auth.status },
      );
    }

    const { searchParams } = new URL(request.url);
    const requestedPage = Number.parseInt(searchParams.get("page") || "1", 10);
    const requestedLimit = Number.parseInt(searchParams.get("limit") || "25", 10);
    const page = Number.isFinite(requestedPage) ? Math.max(1, requestedPage) : 1;
    const limit = Number.isFinite(requestedLimit)
      ? Math.min(50, Math.max(1, requestedLimit))
      : 25;
    const search = (searchParams.get("search") || "").trim().slice(0, 100);
    const status = searchParams.get("status") || "";
    const filter = {};

    if (ORDER_STATUSES.includes(status)) {
      filter.status = status;
    }

    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { "customer.name": { $regex: escapedSearch, $options: "i" } },
        { "customer.email": { $regex: escapedSearch, $options: "i" } },
        { "customer.phone": { $regex: escapedSearch, $options: "i" } },
        { "payment.razorpayOrderId": { $regex: escapedSearch, $options: "i" } },
        { "payment.razorpayPaymentId": { $regex: escapedSearch, $options: "i" } },
      ];

      if (mongoose.Types.ObjectId.isValid(search)) {
        filter.$or.push({ _id: new mongoose.Types.ObjectId(search) });
      }
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .select(
          "customer shippingAddress items currency subtotalPaise discountPaise couponCode totalPaise status payment createdAt updatedAt",
        )
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Order.countDocuments(filter),
    ]);

    return Response.json({
      success: true,
      orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("ADMIN ORDERS GET ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to load orders." },
      { status: 500 },
    );
  }
}
