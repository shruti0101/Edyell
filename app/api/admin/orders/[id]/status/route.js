import mongoose from "mongoose";
import { requireAdmin } from "@/lib/adminAuth";
import Order from "@/models/Order";

const FULFILLMENT_STATUSES = ["processing", "completed", "refunded"];
const PAYMENT_STATUSES = ["payment_pending", "paid", "payment_failed"];

export async function PATCH(request, { params }) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return Response.json(
        { success: false, message: "Administrator access is required." },
        { status: auth.status },
      );
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        { success: false, message: "Invalid order id." },
        { status: 400 },
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { success: false, message: "A valid order status is required." },
        { status: 400 },
      );
    }

    const hasFulfillmentStatus =
      typeof body?.fulfillmentStatus === "string";
    const hasPaymentStatus = typeof body?.paymentStatus === "string";

    if (!hasFulfillmentStatus && !hasPaymentStatus) {
      return Response.json(
        { success: false, message: "Select a valid order status." },
        { status: 400 },
      );
    }

    if (
      hasFulfillmentStatus &&
      !FULFILLMENT_STATUSES.includes(body.fulfillmentStatus)
    ) {
      return Response.json(
        { success: false, message: "Select a valid fulfillment status." },
        { status: 400 },
      );
    }

    if (hasPaymentStatus && !PAYMENT_STATUSES.includes(body.paymentStatus)) {
      return Response.json(
        { success: false, message: "Select a valid payment status." },
        { status: 400 },
      );
    }

    const updates = {};
    if (hasFulfillmentStatus) {
      updates.fulfillmentStatus = body.fulfillmentStatus;
    }
    if (hasPaymentStatus) {
      updates.status = body.paymentStatus;
    }

    const order = await Order.findOneAndUpdate(
      { _id: id, deletedAt: null },
      { $set: updates },
      { returnDocument: "after", runValidators: true },
    ).select("status fulfillmentStatus");

    if (!order) {
      return Response.json(
        { success: false, message: "Order not found." },
        { status: 404 },
      );
    }

    return Response.json({
      success: true,
      paymentStatus: order.status,
      fulfillmentStatus: order.fulfillmentStatus,
    });
  } catch (error) {
    console.error("ADMIN ORDER STATUS PATCH ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to update the order status." },
      { status: 500 },
    );
  }
}
