import { connectDB } from "@/lib/db";
import { formatOrderNumber } from "@/lib/orderNumber";
import Order from "@/models/Order";

const SHIPWAY_ORDER_ENDPOINT = "https://app.shipway.com/api/v2orders";
const SHIPWAY_EWAYBILL_THRESHOLD_PAISE = 5_000_000;

function getCredentials() {
  const username = process.env.SHIPWAY_EMAIL?.trim();
  const password = process.env.SHIPWAY_LICENSE_KEY?.trim();

  if (!username || !password) {
    throw new Error(
      "Shipway is not configured. Set SHIPWAY_EMAIL and SHIPWAY_LICENSE_KEY.",
    );
  }

  return { username, password };
}

function getShipwayOrderId(order) {
  if (typeof order.orderNumber === "number" && order.orderNumber > 0) {
    return formatOrderNumber(order.orderNumber);
  }

  return order._id.toString();
}

function getCustomerName(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return {
    firstName: parts.shift() || "",
    lastName: parts.join(" "),
  };
}

function formatShipwayDate(value) {
  const date = new Date(value);
  const pad = (part) => String(part).padStart(2, "0");

  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
}

function buildShipwayPayload(order) {
  const address = order.shippingAddress;
  const { firstName, lastName } = getCustomerName(order.customer.name);
  const merchantOrderId = getShipwayOrderId(order);
  const payload = {
    order_id: merchantOrderId,
    products: order.items.map((item) => ({
      product: `${item.name}${item.packName ? ` - ${item.packName} Pack` : ""}`,
      price: (item.unitPricePaise / 100).toFixed(2),
      product_code: item.sku || item.productId.toString(),
      product_quantity: String(item.quantity),
      discount: "0",
    })),
    payment_type: "P",
    email: order.customer.email,
    discount: (order.discountPaise / 100).toFixed(2),
    shipping: "0",
    order_total: (order.totalPaise / 100).toFixed(2),
    shipping_address: address.addressLine1,
    shipping_address2: address.addressLine2,
    shipping_city: address.city,
    shipping_state: address.state,
    shipping_country: address.country,
    shipping_firstname: firstName,
    shipping_lastname: lastName,
    shipping_phone: order.customer.phone,
    shipping_zipcode: address.postalCode,
    order_date: formatShipwayDate(order.createdAt),
  };

  if (order.shipway?.ewaybill) {
    payload.ewaybill = order.shipway.ewaybill;
  }

  return { merchantOrderId, payload };
}

function getErrorMessage(error) {
  const message =
    typeof error?.message === "string" && error.message.trim()
      ? error.message.trim()
      : "Shipway order push failed.";
  return message.replace(/\s+/g, " ").slice(0, 500);
}
export async function pushOrderToShipway(orderId) {
  await connectDB();

  const order = await Order.findById(orderId);
  if (!order) {
    return { success: false, message: "Order not found." };
  }

  if (order.status !== "paid") {
    return {
      success: false,
      message: "Only paid orders can be pushed to Shipway.",
    };
  }

  if (order.shipway?.status === "sent") {
    return {
      success: true,
      alreadySent: true,
      message: "This order is already in Shipway.",
    };
  }

  let credentials;
  try {
    credentials = getCredentials();
  } catch (error) {
    const message = getErrorMessage(error);
    await Order.updateOne(
      { _id: order._id, "shipway.status": { $ne: "sent" } },
      {
        $set: {
          "shipway.status": "failed",
          "shipway.message": message,
          "shipway.lastAttemptAt": new Date(),
        },
      },
    );
    return { success: false, message };
  }

  if (
    order.totalPaise > SHIPWAY_EWAYBILL_THRESHOLD_PAISE &&
    !order.shipway?.ewaybill
  ) {
    const message =
      "Shipway requires an e-waybill for orders above ₹50,000. Add the e-waybill before retrying.";
    await Order.updateOne(
      { _id: order._id, "shipway.status": { $ne: "sent" } },
      {
        $set: {
          "shipway.status": "failed",
          "shipway.message": message,
          "shipway.lastAttemptAt": new Date(),
        },
      },
    );
    return { success: false, message };
  }

  const now = new Date();
  const staleSyncTime = new Date(now.getTime() - 2 * 60 * 1000);
  const claimedOrder = await Order.findOneAndUpdate(
    {
      _id: order._id,
      status: "paid",
      $or: [
        { "shipway.status": { $nin: ["sent", "syncing"] } },
        {
          "shipway.status": "syncing",
          "shipway.lastAttemptAt": { $lt: staleSyncTime },
        },
        {
          "shipway.status": "syncing",
          "shipway.lastAttemptAt": null,
        },
      ],
    },
    {
      $set: {
        "shipway.status": "syncing",
        "shipway.lastAttemptAt": now,
        "shipway.message": "",
      },
    },
    { returnDocument: "after" },
  );

  if (!claimedOrder) {
    const currentOrder = await Order.findById(order._id).select("shipway");
    if (currentOrder?.shipway?.status === "sent") {
      return {
        success: true,
        alreadySent: true,
        message: "This order is already in Shipway.",
      };
    }
    return {
      success: false,
      message:
        currentOrder?.shipway?.status === "syncing"
          ? "This order is already being pushed to Shipway. Please wait and refresh."
          : "Unable to start the Shipway order push. Please retry.",
    };
  }

  const { merchantOrderId, payload } = buildShipwayPayload(claimedOrder);

  try {
    const response = await fetch(SHIPWAY_ORDER_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(
          `${credentials.username}:${credentials.password}`,
        ).toString("base64")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });

    const responseText = await response.text();
    let responseBody;
    try {
      responseBody = JSON.parse(responseText);
    } catch {
      throw new Error(
        `Shipway returned an unreadable response (HTTP ${response.status}).`,
      );
    }

    if (
      !response.ok ||
      !responseBody ||
      typeof responseBody !== "object" ||
      responseBody.success !== true
    ) {
      throw new Error(
        (typeof responseBody?.message === "string" && responseBody.message) ||
          `Shipway rejected the order (HTTP ${response.status}).`,
      );
    }

    const message =
      typeof responseBody.message === "string"
        ? responseBody.message
        : "Order added successfully.";
    const updateResult = await Order.updateOne(
      { _id: claimedOrder._id, "shipway.status": "syncing" },
      {
        $set: {
          "shipway.status": "sent",
          "shipway.orderId": merchantOrderId,
          "shipway.message": message.slice(0, 500),
          "shipway.syncedAt": new Date(),
        },
      },
    );
    if (updateResult.modifiedCount !== 1) {
      throw new Error(
        "Shipway accepted the order, but its sync status could not be saved. Check Shipway before retrying.",
      );
    }

    return { success: true, message };
  } catch (error) {
    const message = getErrorMessage(error);
    await Order.updateOne(
      { _id: claimedOrder._id, "shipway.status": "syncing" },
      {
        $set: {
          "shipway.status": "failed",
          "shipway.message": message,
        },
      },
    );
    console.error("SHIPWAY ORDER PUSH ERROR:", {
      orderId: claimedOrder._id.toString(),
      message,
    });
    return { success: false, message };
  }
}
