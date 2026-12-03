import mongoose, { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { sendOrderConfirmation } from "@/lib/email";
import { formatOrderNumber } from "@/lib/orderNumber";
import { getRazorpayCredentials, verifyRazorpaySignature } from "@/lib/razorpay";
import { pushOrderToShipway } from "@/lib/shipway";
import Order from "@/models/Order";
import Product from "@/models/product";
import {
  decrementVariantStock,
  hasNoAvailableInventory,
} from "@/lib/product-inventory";

export async function POST(request) {
  let credentials;
  try {
    credentials = getRazorpayCredentials();
  } catch (error) {
    console.error("RAZORPAY CONFIGURATION ERROR:", error.message);
    return Response.json(
      { success: false, message: "Online payment is not configured yet." },
      { status: 503 },
    );
  }

  try {
    const body = await request.json();
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      body || {};

    if (
      !Types.ObjectId.isValid(orderId) ||
      typeof razorpay_order_id !== "string" ||
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_signature !== "string"
    ) {
      return Response.json(
        { success: false, message: "Invalid payment verification details." },
        { status: 400 },
      );
    }

    if (
      !verifyRazorpaySignature({
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        signature: razorpay_signature,
        keySecret: credentials.keySecret,
      })
    ) {
      return Response.json(
        { success: false, message: "Payment verification failed." },
        { status: 400 },
      );
    }

    await connectDB();
    const order = await Order.findById(orderId);
    if (!order || order.payment.razorpayOrderId !== razorpay_order_id) {
      return Response.json(
        { success: false, message: "The order for this payment could not be found." },
        { status: 404 },
      );
    }

    let confirmationEmailError;
    if (order.status === "paid") {
      if (order.payment.razorpayPaymentId !== razorpay_payment_id) {
        return Response.json(
          { success: false, message: "This order has already been paid." },
          { status: 409 },
        );
      }
    } else {
      const session = await mongoose.startSession();
      let updatedOrder;
      let alreadyPaid = false;
      try {
        await session.withTransaction(async () => {
          updatedOrder = await Order.findOneAndUpdate(
            {
              _id: order._id,
              status: "payment_pending",
              "payment.razorpayOrderId": razorpay_order_id,
            },
            {
              $set: {
                status: "paid",
                "payment.razorpayPaymentId": razorpay_payment_id,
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
              currentOrder.payment.razorpayPaymentId === razorpay_payment_id
            ) {
              alreadyPaid = true;
              return;
            }
            throw new Error("ORDER_ALREADY_PAID");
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

      if (updatedOrder) {
        try {
          await sendOrderConfirmation(updatedOrder);
        } catch (error) {
          console.error("ORDER CONFIRMATION EMAIL ERROR:", error.message);
          confirmationEmailError =
            "Your payment was confirmed, but we couldn't send the confirmation email. Please contact support.";
        }
      }

      if (!updatedOrder && !alreadyPaid) {
        return Response.json(
          { success: false, message: "This order cannot be marked as paid." },
          { status: 409 },
        );
      }
    }

    let shipwayResult;
    try {
      shipwayResult = await pushOrderToShipway(order._id);
    } catch (error) {
      console.error("SHIPWAY ORDER PUSH ERROR:", {
        orderId: order._id.toString(),
        message: error.message,
      });
      shipwayResult = {
        success: false,
        message: "Payment confirmed, but the order could not be synced to Shipway.",
      };
    }

    return Response.json({
      success: true,
      order: {
        id: formatOrderNumber(order.orderNumber ?? order._id),
        orderNumber: order.orderNumber,
        status: "paid",
        totalPaise: order.totalPaise,
        currency: order.currency,
        shipway: {
          success: shipwayResult.success,
          message: shipwayResult.message,
        },
        ...(confirmationEmailError ? { confirmationEmailError } : {}),
      },
    });
  } catch (error) {
    if (error.message?.startsWith("INSUFFICIENT_STOCK:")) {
      console.error("PAID ORDER STOCK CONFLICT:", {
        message: error.message,
      });
      return Response.json(
        {
          success: false,
          message:
            "Payment was received, but stock changed before confirmation. Please contact support.",
        },
        { status: 409 },
      );
    }
    if (error.message === "ORDER_ALREADY_PAID") {
      return Response.json(
        { success: false, message: "This order has already been paid." },
        { status: 409 },
      );
    }
    if (error instanceof SyntaxError) {
      return Response.json(
        { success: false, message: "Invalid payment verification request." },
        { status: 400 },
      );
    }
    console.error("PAYMENT VERIFICATION ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to verify this payment." },
      { status: 500 },
    );
  }
}
