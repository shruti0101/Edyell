import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import {
  calculateCouponDiscountPaise,
  couponAvailabilityFilter,
} from "@/lib/couponPricing";
import { createRazorpayOrder, getRazorpayCredentials } from "@/lib/razorpay";
import { getNextOrderNumber } from "@/lib/orderNumber";
import Coupon from "@/models/Coupon";
import Order from "@/models/Order";
import Product from "@/models/product";

function validateCustomer(customer, address) {
  const cleanCustomer = {
    name: typeof customer?.name === "string" ? customer.name.trim() : "",
    email:
      typeof customer?.email === "string"
        ? customer.email.trim().toLowerCase()
        : "",
    phone: typeof customer?.phone === "string" ? customer.phone.trim() : "",
  };
  const cleanAddress = {
    addressLine1:
      typeof address?.addressLine1 === "string"
        ? address.addressLine1.trim()
        : "",
    addressLine2:
      typeof address?.addressLine2 === "string"
        ? address.addressLine2.trim()
        : "",
    city: typeof address?.city === "string" ? address.city.trim() : "",
    state: typeof address?.state === "string" ? address.state.trim() : "",
    postalCode:
      typeof address?.postalCode === "string" ? address.postalCode.trim() : "",
    country:
      typeof address?.country === "string" ? address.country.trim() : "",
  };

  if (
    cleanCustomer.name.length < 2 ||
    cleanCustomer.name.length > 100 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanCustomer.email) ||
    cleanCustomer.email.length > 254 ||
    !/^[+\d\s()-]{7,20}$/.test(cleanCustomer.phone)
  ) {
    return { error: "Enter a valid name, email address, and phone number." };
  }

  if (
    !cleanAddress.addressLine1 ||
    cleanAddress.addressLine1.length > 150 ||
    cleanAddress.addressLine2.length > 150 ||
    !cleanAddress.city ||
    cleanAddress.city.length > 80 ||
    !cleanAddress.state ||
    cleanAddress.state.length > 80 ||
    !/^[A-Za-z0-9\s-]{3,12}$/.test(cleanAddress.postalCode) ||
    !cleanAddress.country ||
    cleanAddress.country.length > 80
  ) {
    return { error: "Enter a valid shipping address and postal code." };
  }

  return { customer: cleanCustomer, shippingAddress: cleanAddress };
}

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
    const validated = validateCustomer(
      body?.customer,
      body?.shippingAddress,
    );
    if (validated.error) {
      return Response.json(
        { success: false, message: validated.error },
        { status: 400 },
      );
    }
    const { customer, shippingAddress } = validated;

    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("token")?.value;
    let userId = null;
    if (sessionToken) {
      let decoded;
      try {
        decoded = jwt.verify(sessionToken, process.env.JWT_SECRET);
      } catch {
        return Response.json(
          { success: false, message: "Your session has expired. Please sign in again." },
          { status: 401 },
        );
      }

      if (
        !decoded ||
        typeof decoded !== "object" ||
        typeof decoded.userId !== "string" ||
        !mongoose.Types.ObjectId.isValid(decoded.userId)
      ) {
        return Response.json(
          { success: false, message: "Your session is invalid. Please sign in again." },
          { status: 401 },
        );
      }
      userId = decoded.userId;
    }

    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 30) {
      return Response.json(
        { success: false, message: "Your cart is empty or contains too many items." },
        { status: 400 },
      );
    }

    const quantities = new Map();
    const requestedItems = new Map();
    for (const item of body.items) {
      const productId = String(item?.productId || item?.id || "");
      const quantity = Number(item?.quantity);
      const colorId =
        typeof item?.colorId === "string" ? item.colorId.trim() : "";
      const colorName =
        typeof item?.colorName === "string" ? item.colorName.trim() : "";
      const colorValue =
        typeof item?.colorValue === "string" ? item.colorValue.trim() : "";
      const packName =
        typeof item?.packName === "string" && item.packName.trim()
          ? item.packName.trim()
          : "Single";
      if (
        !mongoose.Types.ObjectId.isValid(productId) ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 99 ||
        !["Single", "Dual"].includes(packName) ||
        colorId.length > 64 ||
        (colorId && !mongoose.Types.ObjectId.isValid(colorId)) ||
        colorName.length > 100 ||
        colorValue.length > 30
      ) {
        return Response.json(
          { success: false, message: "Your cart contains an invalid item or quantity." },
          { status: 400 },
        );
      }

      const variantKey = colorId
        ? `id:${colorId}`
        : JSON.stringify([colorName, colorValue]);
      const itemKey = JSON.stringify([productId, packName, variantKey]);
      const existingItem = requestedItems.get(itemKey);
      requestedItems.set(itemKey, {
        productId,
        packName,
        colorId,
        colorName,
        colorValue,
        quantity: (existingItem?.quantity || 0) + quantity,
      });
      quantities.set(productId, (quantities.get(productId) || 0) + quantity);
    }

    if (
      [...quantities.values()].some((quantity) => quantity > 99) ||
      [...requestedItems.values()].some((item) => item.quantity > 99)
    ) {
      return Response.json(
        { success: false, message: "An item quantity cannot exceed 99." },
        { status: 400 },
      );
    }

    await connectDB();
    const products = await Product.find({
      _id: { $in: [...quantities.keys()] },
      active: true,
    })
      .select("name sku price singlePackPrice dualPackPrice colors images mainImage stock trackInventory outOfStock")
      .lean();

    if (products.length !== quantities.size) {
      return Response.json(
        { success: false, message: "One or more products are no longer available." },
        { status: 409 },
      );
    }

    const productsById = new Map(
      products.map((product) => [String(product._id), product]),
    );
    for (const product of products) {
      const quantity = quantities.get(String(product._id));
      if (product.outOfStock) {
        throw new Error(`OUT_OF_STOCK:${product.name}`);
      }
      if (product.trackInventory && quantity > Number(product.stock || 0)) {
        throw new Error(`INSUFFICIENT_STOCK:${product.name}`);
      }
    }

    const items = [];
    for (const requestedItem of requestedItems.values()) {
      const product = productsById.get(requestedItem.productId);
      const availableColors = Array.isArray(product.colors)
        ? product.colors.filter((color) => color.name?.trim())
        : [];
      let selectedColor = null;

      if (availableColors.length > 0) {
        if (!requestedItem.colorId && !requestedItem.colorName) {
          return Response.json(
            { success: false, message: `Choose a color for ${product.name}.` },
            { status: 400 },
          );
        }

        selectedColor =
          availableColors.find(
            (color) => String(color._id) === requestedItem.colorId,
          ) ||
          availableColors.find(
            (color) =>
              color.name.trim() === requestedItem.colorName &&
              (!requestedItem.colorValue ||
                String(color.value || "") === requestedItem.colorValue),
          );

        if (!selectedColor) {
          return Response.json(
            {
              success: false,
              message: `The selected color for ${product.name} is no longer available.`,
            },
            { status: 409 },
          );
        }
      } else if (requestedItem.colorId || requestedItem.colorName) {
        return Response.json(
          {
            success: false,
            message: `The selected color for ${product.name} is no longer available.`,
          },
          { status: 409 },
        );
      }

      const packPrice =
        requestedItem.packName === "Dual"
          ? product.dualPackPrice
          : product.singlePackPrice;
      const hasSinglePackPrice =
        product.singlePackPrice !== undefined &&
        product.singlePackPrice !== null &&
        product.singlePackPrice !== "";
      const hasDualPackPrice =
        product.dualPackPrice !== undefined &&
        product.dualPackPrice !== null &&
        product.dualPackPrice !== "";
      const hasPackOptions = hasSinglePackPrice || hasDualPackPrice;
      const hasSelectedPackPrice =
        requestedItem.packName === "Single"
          ? hasSinglePackPrice
          : requestedItem.packName === "Dual"
            ? hasDualPackPrice
            : false;
      if (
        (requestedItem.packName === "Dual" && !hasDualPackPrice) ||
        (hasPackOptions && !hasSelectedPackPrice)
      ) {
        return Response.json(
          {
            success: false,
            message: `The selected pack for ${product.name} is no longer available.`,
          },
          { status: 409 },
        );
      }
      const selectedPackPrice =
        hasPackOptions && hasSelectedPackPrice
          ? Number(packPrice)
          : Number(product.price);
      const selectedPackName = hasPackOptions ? requestedItem.packName : "";
      const colorPriceAdjustment =
        selectedColor?.price !== undefined &&
        selectedColor?.price !== null &&
        selectedColor?.price !== ""
          ? Number(selectedColor.price) - Number(product.price)
          : 0;
      const price = selectedPackPrice + colorPriceAdjustment;
      const unitPricePaise = Math.round(price * 100);
      if (!Number.isSafeInteger(unitPricePaise) || unitPricePaise < 0) {
        throw new Error(`INVALID_PRODUCT_PRICE:${product._id}`);
      }
      const lineTotalPaise = unitPricePaise * requestedItem.quantity;
      if (!Number.isSafeInteger(lineTotalPaise)) {
        throw new Error(`INVALID_PRODUCT_PRICE:${product._id}`);
      }

      items.push({
        productId: product._id,
        name: `${product.name}${
          selectedColor ? ` - ${selectedColor.name}` : ""
        }`,
        sku: product.sku || "",
        packName: selectedPackName,
        image:
          selectedColor?.image ||
          product.mainImage ||
          product.images?.[0] ||
          "",
        unitPricePaise,
        quantity: requestedItem.quantity,
        lineTotalPaise,
      });
    }

    const subtotalPaise = items.reduce(
      (total, item) => total + item.lineTotalPaise,
      0,
    );
    let discountPaise = 0;
    let couponCode = "";
    const requestedCoupon =
      typeof body.couponCode === "string"
        ? body.couponCode.trim().toUpperCase()
        : "";

    if (requestedCoupon) {
      if (requestedCoupon.length > 40) {
        return Response.json(
          { success: false, message: "Enter a valid discount code." },
          { status: 400 },
        );
      }

      const coupon = await Coupon.findOne({
        ...couponAvailabilityFilter(),
        code: requestedCoupon,
      }).lean();

      if (!coupon || subtotalPaise < Math.round(Number(coupon.minimumOrderAmount) * 100)) {
        return Response.json(
          { success: false, message: "This discount code is invalid or no longer eligible." },
          { status: 400 },
        );
      }

      discountPaise = calculateCouponDiscountPaise(subtotalPaise, coupon);
      couponCode = coupon.code;
    }

    const totalPaise = subtotalPaise - discountPaise;
    if (!Number.isSafeInteger(totalPaise) || totalPaise < 100) {
      return Response.json(
        { success: false, message: "The order total must be at least ₹1.00 to pay online." },
        { status: 400 },
      );
    }

    let order;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        order = await Order.create({
          userId,
          customer,
          shippingAddress,
          items,
          currency: "INR",
          subtotalPaise,
          discountPaise,
          couponCode,
          totalPaise,
          orderNumber: await getNextOrderNumber(Order),
          status: "payment_pending",
          fulfillmentStatus: "processing",
        });
        break;
      } catch (createError) {
        if (createError?.code !== 11000) {
          throw createError;
        }
      }
    }

    if (!order) {
      throw new Error("Unable to assign a unique order number.");
    }

    try {
      const razorpayOrder = await createRazorpayOrder({
        amountPaise: totalPaise,
        receipt: order._id.toString(),
        ...credentials,
      });
      order.payment.razorpayOrderId = razorpayOrder.id;
      await order.save();
    } catch (error) {
      order.status = "payment_failed";
      await order.save();
      console.error("ORDER PAYMENT INITIALIZATION ERROR:", error);
      return Response.json(
        { success: false, message: "Unable to start payment. Please try again." },
        { status: 502 },
      );
    }

    return Response.json({
      success: true,
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
      razorpayOrderId: order.payment.razorpayOrderId,
      keyId: credentials.keyId,
      amountPaise: totalPaise,
      currency: "INR",
      summary: {
        subtotalPaise,
        discountPaise,
        totalPaise,
        couponCode,
      },
      items: items.map((item) => ({
        productId: item.productId.toString(),
        name: item.name,
        packName: item.packName,
        unitPricePaise: item.unitPricePaise,
        quantity: item.quantity,
        lineTotalPaise: item.lineTotalPaise,
      })),
    });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json(
        { success: false, message: "Invalid checkout request." },
        { status: 400 },
      );
    }
    if (error.message?.startsWith("INSUFFICIENT_STOCK:")) {
      return Response.json(
        {
          success: false,
          message: `${error.message.slice("INSUFFICIENT_STOCK:".length)} does not have enough stock.`,
        },
        { status: 409 },
      );
    }
    if (error.message?.startsWith("OUT_OF_STOCK:")) {
      return Response.json(
        {
          success: false,
          message: `${error.message.slice("OUT_OF_STOCK:".length)} is out of stock.`,
        },
        { status: 409 },
      );
    }
    if (error.message?.startsWith("INVALID_PRODUCT_PRICE:")) {
      console.error("INVALID PRODUCT PRICE IN ORDER:", error.message);
      return Response.json(
        { success: false, message: "A product in your cart has an invalid price." },
        { status: 500 },
      );
    }

    console.error("CREATE ORDER ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to create your order." },
      { status: 500 },
    );
  }
}
