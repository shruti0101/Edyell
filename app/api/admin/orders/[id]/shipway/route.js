import mongoose from "mongoose";
import { requireAdmin } from "@/lib/adminAuth";
import { pushOrderToShipway } from "@/lib/shipway";
import Order from "@/models/Order";

export async function POST(request, { params }) {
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

    const body = await request.json();
    const ewaybill =
      typeof body?.ewaybill === "string" ? body.ewaybill.trim() : "";
    if (ewaybill.length > 50) {
      return Response.json(
        { success: false, message: "E-waybill must be 50 characters or fewer." },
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

    if (ewaybill && order.shipway?.ewaybill !== ewaybill) {
      order.set("shipway.ewaybill", ewaybill);
      await order.save();
    }

    const result = await pushOrderToShipway(id);
    const updatedOrder = await Order.findById(id).select("shipway");

    return Response.json(
      {
        success: result.success,
        message: result.message,
        shipway: updatedOrder?.shipway,
      },
      { status: result.success ? 200 : 502 },
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json(
        { success: false, message: "Invalid Shipway retry request." },
        { status: 400 },
      );
    }
    console.error("ADMIN SHIPWAY ORDER PUSH ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to push this order to Shipway." },
      { status: 500 },
    );
  }
}
