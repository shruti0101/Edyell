import { connectDB } from "@/lib/db";
import Coupon from "@/models/Coupon";

function availabilityFilter(now = new Date()) {
  return {
    active: true,
    $and: [
      { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
      { $or: [{ endsAt: null }, { endsAt: { $gte: now } }] },
    ],
  };
}

export async function GET() {
  try {
    await connectDB();
    const coupons = await Coupon.find(availabilityFilter())
      .select(
        "code title description discountType discountValue minimumOrderAmount startsAt endsAt",
      )
      .sort({ createdAt: -1 })
      .lean();
    return Response.json({ success: true, coupons });
  } catch (error) {
    console.error("COUPONS GET ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to load coupons." },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const { code, subtotal } = await request.json();
    const normalizedCode =
      typeof code === "string" ? code.trim().toUpperCase() : "";
    const cleanSubtotal = Number(subtotal);
    if (
      !normalizedCode ||
      !Number.isFinite(cleanSubtotal) ||
      cleanSubtotal < 0
    ) {
      return Response.json(
        {
          success: false,
          message: "Enter a valid coupon code and cart subtotal.",
        },
        { status: 400 },
      );
    }

    await connectDB();
    const coupon = await Coupon.findOne({
      ...availabilityFilter(),
      code: normalizedCode,
    }).lean();
    if (!coupon) {
      return Response.json(
        {
          success: false,
          message: "This coupon is invalid or no longer active.",
        },
        { status: 404 },
      );
    }
    if (cleanSubtotal < coupon.minimumOrderAmount) {
      return Response.json(
        {
          success: false,
          message: `Add ₹${(coupon.minimumOrderAmount - cleanSubtotal).toFixed(2)} more to use this coupon.`,
        },
        { status: 400 },
      );
    }

    const rawDiscount =
      coupon.discountType === "percent"
        ? (cleanSubtotal * coupon.discountValue) / 100
        : coupon.discountValue;
    const discountAmount = Math.min(
      cleanSubtotal,
      Math.round(rawDiscount * 100) / 100,
    );

    return Response.json({
      success: true,
      coupon: {
        code: coupon.code,
        title: coupon.title,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        minimumOrderAmount: coupon.minimumOrderAmount,
      },
      discountAmount,
    });
  } catch (error) {
    console.error("COUPON VALIDATION ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to validate this coupon." },
      { status: 500 },
    );
  }
}
