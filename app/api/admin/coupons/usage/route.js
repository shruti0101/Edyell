import mongoose from "mongoose";
import { requireAdmin } from "@/lib/adminAuth";
import Coupon from "@/models/Coupon";
import Order from "@/models/Order";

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
    const couponId = searchParams.get("couponId") || "";
    const requestedPage = Number.parseInt(searchParams.get("page") || "1", 10);
    const page = Number.isFinite(requestedPage)
      ? Math.max(1, requestedPage)
      : 1;
    const limit = 20;

    if (!mongoose.Types.ObjectId.isValid(couponId)) {
      return Response.json(
        { success: false, message: "A valid coupon id is required." },
        { status: 400 },
      );
    }

    const coupon = await Coupon.findById(couponId).select("code").lean();
    if (!coupon) {
      return Response.json(
        { success: false, message: "Coupon not found." },
        { status: 404 },
      );
    }

    const filter = {
      couponCode: coupon.code,
      status: "paid",
      deletedAt: null,
    };
    const [orders, total] = await Promise.all([
      Order.find(filter)
        .select(
          "orderNumber customer items currency subtotalPaise discountPaise couponCode totalPaise fulfillmentStatus createdAt",
        )
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Order.countDocuments(filter),
    ]);

    return Response.json({
      success: true,
      couponCode: coupon.code,
      orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("ADMIN COUPON USAGE GET ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to load coupon purchases." },
      { status: 500 },
    );
  }
}
