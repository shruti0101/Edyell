import { createHmac, timingSafeEqual } from "node:crypto";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { sendOrderConfirmation } from "@/lib/email";
import { pushOrderToShipway } from "@/lib/shipway";
import {
  decrementVariantStock,
  hasNoAvailableInventory,
} from "@/lib/product-inventory";
import { getRazorpayCredentials } from "@/lib/razorpay";
import Order from "@/models/Order";
import Product from "@/models/product";

function verifyWebhookSignature(rawBody, signature, secret) {
  if (!signature || !secret) return false;

  const expected = createHmac("sha256", secret).update(rawBody).digest();
  const received = Buffer.from(signature, "hex");

  return (
    received.length === expected.length &&
    timingSafeEqual(received, expected)
  );
}

async function confirmCapturedPayment(razorpayOrderId, paymentId) {
  await connectDB();

  const order = await Order.findOne({
    "payment.razorpayOrderId": razorpayOrderId,
  });

  if (!order) {
    return { status: "not_found" };
  }

  if (order.status === "paid") {
    return {
      status:
        order.payment.razorpayPaymentId === paymentId
          ? "already_paid"
          : "payment_mismatch",
    };
  }

  const session = await mongoose.startSession();
  let updatedOrder;
  try {
    await session.withTransaction(async () => {
      updatedOrder = await Order.findOneAndUpdate(
        {
          _id: order._id,
          status: "payment_pending",
          "payment.razorpayOrderId": razorpayOrderId,
        },
        {
          $set: {
            status: "paid",
            "payment.razorpayPaymentId": paymentId,
          },
        },
        { returnDocument: "after", session },
      );

      if (!updatedOrder) {
        const currentOrder = await Order.findById(order._id)
          .select("status payment.razorpayPaymentId")
          .session(session);

        if (
          currentOrder?.status === "paid" &&
          currentOrder.payment.razorpayPaymentId === paymentId
        ) {
          updatedOrder = currentOrder;
          return;
        }

        throw new Error("ORDER_PAYMENT_CONFLICT");
      }

      for (const item of updatedOrder.items) {
        const product = await Product.findById(item.productId).session(
          session,
        );
        if (!product || product.active === false || product.outOfStock) {
          throw new Error(
            `INSUFFICIENT_STOCK:${product?.name || item.name}:0`,
          );
        }
        decrementVariantStock(product, item);
        if (hasNoAvailableInventory(product)) {
          product.active = false;
        }
        await product.save({ session });
      }
    });
  } finally {
    await session.endSession();
  }

  if (!updatedOrder) {
    return { status: "payment_conflict" };
  }

  try {
    await sendOrderConfirmation(updatedOrder);
  } catch (error) {
    console.error("WEBHOOK ORDER CONFIRMATION EMAIL ERROR:", error.message);
  }

  try {
    await pushOrderToShipway(updatedOrder._id);
  } catch (error) {
    console.error("WEBHOOK SHIPWAY ORDER PUSH ERROR:", error.message);
  }

  return { status: "paid", order: updatedOrder };
}

export async function POST(request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  let webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!webhookSecret) {
    try {
      webhookSecret = getRazorpayCredentials().keySecret;
    } catch {
      return Response.json(
        { success: false, message: "Razorpay webhook is not configured." },
        { status: 503 },
      );
    }
  }

  if (!verifyWebhookSignature(rawBody, signature, webhookSecret)) {
    return Response.json(
      { success: false, message: "Invalid webhook signature." },
      { status: 400 },
    );
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return Response.json(
      { success: false, message: "Invalid webhook payload." },
      { status: 400 },
    );
  }

  if (payload?.event !== "payment.captured") {
    return Response.json({ success: true });
  }

  const payment = payload?.payload?.payment?.entity;
  const razorpayOrderId =
    typeof payment?.order_id === "string" ? payment.order_id : "";
  const paymentId =
    typeof payment?.id === "string" ? payment.id : "";
  const captured =
    payment?.status === "captured" ||
    payment?.captured === true;

  if (!razorpayOrderId || !paymentId || !captured) {
    return Response.json(
      { success: false, message: "Invalid captured payment payload." },
      { status: 400 },
    );
  }

  try {
    const result = await confirmCapturedPayment(razorpayOrderId, paymentId);

    if (result.status === "not_found") {
      return Response.json(
        { success: false, message: "Order for captured payment not found." },
        { status: 404 },
      );
    }

    if (result.status === "payment_mismatch") {
      return Response.json(
        { success: false, message: "Captured payment does not match this order." },
        { status: 409 },
      );
    }

    return Response.json({ success: true, status: result.status });
  } catch (error) {
    console.error("RAZORPAY PAYMENT CAPTURE WEBHOOK ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to confirm captured payment." },
      { status: 500 },
    );
  }
}
