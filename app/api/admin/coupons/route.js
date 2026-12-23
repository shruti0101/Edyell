import { requireAdmin } from "@/lib/adminAuth";
import Coupon from "@/models/Coupon";
import mongoose from "mongoose";
import Product from "@/models/product";

const adminRequired = (auth) =>
  Response.json(
    {
      success: false,
      message: auth.status === 401
        ? "Sign in with an administrator account to manage coupons."
        : "The signed-in account does not have administrator access. Sign in with an administrator account.",
    },
    { status: auth.status },
  );

function validateCoupon(data) {
  const code = typeof data.code === "string" ? data.code.trim().toUpperCase() : "";
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const discountType = data.discountType;
  const discountValue = Number(data.discountValue);
  const minimumOrderAmount = Number(data.minimumOrderAmount || 0);
  const productIds = data.productIds === undefined ? [] : data.productIds;
  const startsAt = data.startsAt ? new Date(data.startsAt) : null;
  const endsAt = data.endsAt ? new Date(data.endsAt) : null;

  if (!title) return { error: "Enter a coupon title." };
  if (!/^[A-Z0-9@_-]{2,40}$/.test(code)) {
    return { error: "Enter a code between 2 and 40 characters using letters, numbers, @, hyphens or underscores." };
  }
  if (!Number.isFinite(discountValue) || discountValue <= 0) {
    return { error: "Discount value must be greater than zero." };
  }
  if (discountType !== "fixed" && discountType !== "percent") {
    return { error: "Choose a fixed or percentage discount." };
  }
  if (discountType === "percent" && discountValue > 100) {
    return { error: "Percentage discounts cannot exceed 100%." };
  }
  if (!Number.isFinite(minimumOrderAmount) || minimumOrderAmount < 0) {
    return { error: "Minimum order amount cannot be negative." };
  }
  if (
    !Array.isArray(productIds) ||
    productIds.some(
      (id) => typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id),
    )
  ) {
    return { error: "Select valid products for this coupon." };
  }
  if (startsAt && Number.isNaN(startsAt.getTime())) {
    return { error: "Enter a valid start date." };
  }
  if (endsAt && Number.isNaN(endsAt.getTime())) {
    return { error: "Enter a valid end date." };
  }
  if (startsAt && endsAt && startsAt > endsAt) {
    return { error: "End date must be after the start date." };
  }

  return {
    value: {
      code,
      title,
      description: typeof data.description === "string" ? data.description.trim() : "",
      discountType,
      discountValue,
      minimumOrderAmount,
      productIds: [...new Set(productIds)],
      startsAt,
      endsAt,
      active: data.active !== false,
      isPublic: data.isPublic !== false,
    },
  };
}

async function validateSelectedProducts(productIds) {
  if (!productIds.length) return true;
  const count = await Product.countDocuments({ _id: { $in: productIds } });
  return count === productIds.length;
}

export async function GET() {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) return adminRequired(auth);

    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
    return Response.json({ success: true, coupons });
  } catch (error) {
    console.error("ADMIN COUPONS GET ERROR:", error);
    return Response.json({ success: false, message: "Unable to load coupons." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) return adminRequired(auth);

    const parsed = validateCoupon(await request.json());
    if (parsed.error) return Response.json({ success: false, message: parsed.error }, { status: 400 });
    if (!(await validateSelectedProducts(parsed.value.productIds))) {
      return Response.json({ success: false, message: "One or more selected products no longer exist." }, { status: 400 });
    }

    const coupon = await Coupon.create(parsed.value);
    return Response.json({ success: true, coupon }, { status: 201 });
  } catch (error) {
    if (error?.code === 11000) {
      return Response.json({ success: false, message: "That coupon code already exists." }, { status: 409 });
    }
    console.error("ADMIN COUPONS POST ERROR:", error);
    return Response.json({ success: false, message: "Unable to create coupon." }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) return adminRequired(auth);

    const data = await request.json();
    const parsed = validateCoupon(data);
    if (parsed.error) return Response.json({ success: false, message: parsed.error }, { status: 400 });
    if (!(await validateSelectedProducts(parsed.value.productIds))) {
      return Response.json({ success: false, message: "One or more selected products no longer exist." }, { status: 400 });
    }

    const coupon = await Coupon.findByIdAndUpdate(data.id, parsed.value, {
      returnDocument: "after",
      runValidators: true,
    });
    if (!coupon) return Response.json({ success: false, message: "Coupon not found." }, { status: 404 });
    return Response.json({ success: true, coupon });
  } catch (error) {
    if (error?.code === 11000) {
      return Response.json({ success: false, message: "That coupon code already exists." }, { status: 409 });
    }
    console.error("ADMIN COUPONS PUT ERROR:", error);
    return Response.json({ success: false, message: "Unable to update coupon." }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) return adminRequired(auth);

    const id = new URL(request.url).searchParams.get("id");
    if (!id) return Response.json({ success: false, message: "Coupon id is required." }, { status: 400 });

    const coupon = await Coupon.findByIdAndDelete(id);
    if (!coupon) return Response.json({ success: false, message: "Coupon not found." }, { status: 404 });
    return Response.json({ success: true });
  } catch (error) {
    console.error("ADMIN COUPONS DELETE ERROR:", error);
    return Response.json({ success: false, message: "Unable to delete coupon." }, { status: 500 });
  }
}