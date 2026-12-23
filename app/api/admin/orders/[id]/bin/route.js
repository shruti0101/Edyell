import mongoose from "mongoose";
import { requireAdmin } from "@/lib/adminAuth";
import Order from "@/models/Order";

export async function PATCH(_request, { params }) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return Response.json(
        { success: false, message: auth.status === 401 ? "Sign in with an administrator account to manage orders." : "Administrator access is required." },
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

    const order = await Order.findById(id);
    if (!order) {
      return Response.json(
        { success: false, message: "Order not found." },
        { status: 404 },
      );
    }

    if (order.deletedAt) {
      return Response.json({ success: true, message: "Order is already in the bin." });
    }

    order.deletedAt = new Date();
    await order.save();

    return Response.json({
      success: true,
      message: "Order moved to bin successfully.",
    });
  } catch (error) {
    console.error("ADMIN ORDER MOVE TO BIN ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to move this order to the bin." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request, { params }) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return Response.json(
        {
          success: false,
          message:
            auth.status === 401
              ? "Sign in with an administrator account to manage orders."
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

    const order = await Order.findOneAndDelete({
      _id: id,
      deletedAt: { $ne: null },
    });

    if (!order) {
      return Response.json(
        {
          success: false,
          message: "Only an order already in the bin can be permanently deleted.",
        },
        { status: 404 },
      );
    }

    return Response.json({
      success: true,
      message: "Order permanently deleted.",
    });
  } catch (error) {
    console.error("ADMIN ORDER PERMANENT DELETE ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to permanently delete this order." },
      { status: 500 },
    );
  }
}
