import { connectDB } from "@/lib/db";
import Coupon from "@/models/Coupon";
import {
  calculateCouponDiscountPaise,
  couponAvailabilityFilter,
  getCouponEligibleSubtotalPaise,
} from "@/lib/couponPricing";

export async function GET() {
  try {
    await connectDB();
    const coupons = await Coupon.find({
      ...couponAvailabilityFilter(),
      $or: [{ isPublic: true }, { isPublic: { $exists: false } }],
    })
      .select(
        "code title description discountType discountValue minimumOrderAmount startsAt endsAt isPublic",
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
    const { code, subtotal, items: requestedItems } = await request.json();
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
      ...couponAvailabilityFilter(),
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

    let cleanSubtotalPaise = Math.round(cleanSubtotal * 100);
    let eligibleSubtotalPaise = cleanSubtotalPaise;
    if (Array.isArray(requestedItems)) {
      const items = requestedItems.map((item) => ({
        productId:
          typeof item?.productId === "string" ? item.productId : "",
        lineTotalPaise: Number(item?.lineTotalPaise),
      }));
      if (
        items.some(
          (item) =>
            !item.productId ||
            !Number.isSafeInteger(item.lineTotalPaise) ||
            item.lineTotalPaise < 0,
        )
      ) {
        return Response.json(
          { success: false, message: "Your cart contains an invalid item." },
          { status: 400 },
        );
      }
      cleanSubtotalPaise = items.reduce(
        (total, item) => total + item.lineTotalPaise,
        0,
      );
      eligibleSubtotalPaise = getCouponEligibleSubtotalPaise(items, coupon);
    } else if (coupon.productIds?.length) {
      return Response.json(
        {
          success: false,
          message: "Add an eligible product to your cart to use this coupon.",
        },
        { status: 400 },
      );
    }

    if (!Number.isSafeInteger(cleanSubtotalPaise)) {
      return Response.json(
        { success: false, message: "Your cart total is too large." },
        { status: 400 },
      );
    }
    if (cleanSubtotalPaise < Math.round(coupon.minimumOrderAmount * 100)) {
      return Response.json(
        {
          success: false,
          message: `Add ₹${((Math.round(coupon.minimumOrderAmount * 100) - cleanSubtotalPaise) / 100).toFixed(2)} more to use this coupon.`,
        },
        { status: 400 },
      );
    }
    if (eligibleSubtotalPaise <= 0) {
      return Response.json(
        {
          success: false,
          message: "Add an eligible product to your cart to use this coupon.",
        },
        { status: 400 },
      );
    }

    const discountAmount =
      calculateCouponDiscountPaise(
        eligibleSubtotalPaise,
        coupon,
      ) / 100;

    return Response.json({
      success: true,
      coupon: {
        code: coupon.code,
        title: coupon.title,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        minimumOrderAmount: coupon.minimumOrderAmount,
        productIds: (coupon.productIds || []).map(String),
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
