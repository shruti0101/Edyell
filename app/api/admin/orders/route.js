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
    const month = searchParams.get("month") || "";
    const dateFrom = searchParams.get("dateFrom") || "";
    const dateTo = searchParams.get("dateTo") || "";
    const view = searchParams.get("view") === "bin" ? "bin" : "orders";
    const filter = view === "bin" ? { deletedAt: { $ne: null } } : { deletedAt: null };

    const dateField = view === "bin" ? "deletedAt" : "createdAt";
    let rangeStart = null;
    let rangeEnd = null;

    if (dateFrom) {
      const date = new Date(`${dateFrom}T00:00:00.000Z`);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(dateFrom) ||
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== dateFrom
      ) {
        return Response.json(
          { success: false, message: "Invalid start date." },
          { status: 400 },
        );
      }
      rangeStart = date;
    }

    if (dateTo) {
      const date = new Date(`${dateTo}T00:00:00.000Z`);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(dateTo) ||
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== dateTo
      ) {
        return Response.json(
          { success: false, message: "Invalid end date." },
          { status: 400 },
        );
      }
      date.setUTCDate(date.getUTCDate() + 1);
      rangeEnd = date;
    }

    if (month) {
      const match = month.match(/^(\d{4})-(\d{2})$/);
      if (!match || Number(match[2]) < 1 || Number(match[2]) > 12) {
        return Response.json(
          { success: false, message: "Invalid month." },
          { status: 400 },
        );
      }

      const year = Number(match[1]);
      const monthIndex = Number(match[2]) - 1;
      const monthStart = new Date(Date.UTC(year, monthIndex, 1));
      const monthEnd = new Date(Date.UTC(year, monthIndex + 1, 1));
      if (
        monthStart.getUTCFullYear() !== year ||
        monthStart.getUTCMonth() !== monthIndex
      ) {
        return Response.json(
          { success: false, message: "Invalid month." },
          { status: 400 },
        );
      }

      if (!rangeStart || monthStart > rangeStart) rangeStart = monthStart;
      if (!rangeEnd || monthEnd < rangeEnd) rangeEnd = monthEnd;
    }

    if (rangeStart || rangeEnd) {
      filter[dateField] = {};
      if (rangeStart) filter[dateField].$gte = rangeStart;
      if (rangeEnd) filter[dateField].$lt = rangeEnd;
    }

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

      const orderNumberMatch = search.match(/^#?\s*(\d+)\s*$/);
      const numericSearch = orderNumberMatch
        ? Number.parseInt(orderNumberMatch[1], 10)
        : NaN;
      if (Number.isSafeInteger(numericSearch) && numericSearch > 0) {
        filter.$or.push({ orderNumber: numericSearch });
      }

      if (mongoose.Types.ObjectId.isValid(search)) {
        filter.$or.push({ _id: new mongoose.Types.ObjectId(search) });
      }
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .select(
          "orderNumber customer shippingAddress items currency subtotalPaise discountPaise couponCode totalPaise status fulfillmentStatus trackingNumber payment shipway createdAt updatedAt deletedAt",
        )
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Order.countDocuments(filter),
    ]);

    return Response.json({
      success: true,
      orders: orders.map((order) => ({
        ...order,
        fulfillmentStatus: order.fulfillmentStatus || "processing",
      })),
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
