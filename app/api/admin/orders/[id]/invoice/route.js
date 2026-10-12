import mongoose from "mongoose";
import { requireAdmin } from "@/lib/adminAuth";
import { createOrderInvoicePdf } from "@/lib/invoice";
import { formatOrderNumber } from "@/lib/orderNumber";
import Order from "@/models/Order";

export async function GET(_request, { params }) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return Response.json(
        {
          success: false,
          message:
            auth.status === 401
              ? "Sign in with an administrator account to download invoices."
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

    const order = await Order.findById(id).lean();
    if (!order) {
      return Response.json(
        { success: false, message: "Order not found." },
        { status: 404 },
      );
    }

    const pdfBuffer = await createOrderInvoicePdf(order);
    const filename = `invoice-${formatOrderNumber(
      order.orderNumber ?? order._id,
    ).replace("#", "")}.pdf`;

    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("ADMIN ORDER INVOICE GET ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to generate this invoice." },
      { status: 500 },
    );
  }
}
