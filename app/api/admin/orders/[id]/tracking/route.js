import mongoose from "mongoose";
import { requireAdmin } from "@/lib/adminAuth";
import { sendTrackingEmail } from "@/lib/email";
import Order from "@/models/Order";

export async function PATCH(request, { params }) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return Response.json(
        {
          success: false,
          message:
            auth.status === 401
              ? "Sign in with an administrator account to manage tracking."
              : "Administrator access is required.",
        },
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
        { success: false, message: "A tracking number is required." },
        { status: 400 },
      );
    }

    const trackingNumber =
      typeof body?.trackingNumber === "string"
        ? body.trackingNumber.trim()
        : "";
    if (!trackingNumber || trackingNumber.length > 100) {
      return Response.json(
        {
          success: false,
          message: "Enter a tracking number between 1 and 100 characters.",
        },
        { status: 400 },
      );
    }

    const order = await Order.findById(id);
    if (!order) {
      return Response.json(
        { success: false, message: "Order not found." },
        { status: 404 },
      );
    }

    order.trackingNumber = trackingNumber;
    await order.save();

    try {
      await sendTrackingEmail(order, trackingNumber);
    } catch (error) {
      console.error("ADMIN TRACKING EMAIL SEND ERROR:", error);
      return Response.json(
        {
          success: false,
          trackingNumberSaved: true,
          trackingNumber,
          message:
            "Tracking number saved, but the email could not be sent. Check email settings and try sending again.",
        },
        { status: 502 },
      );
    }

    return Response.json({
      success: true,
      trackingNumberSaved: true,
      trackingNumber,
      message: `Tracking email sent to ${order.customer.email}.`,
    });
  } catch (error) {
    console.error("ADMIN ORDER TRACKING PATCH ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to save tracking details." },
      { status: 500 },
    );
  }
}
