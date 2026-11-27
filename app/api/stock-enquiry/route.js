import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { sendStockEnquiry } from "@/lib/email";
import { getAvailableColors, getAvailablePacks } from "@/lib/product-pricing";
import { getVariantStock } from "@/lib/product-inventory";
import Product from "@/models/product";

const isEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export async function POST(request) {
  try {
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const city = typeof body?.city === "string" ? body.city.trim() : "";
    const requirement = Number(body?.requirement);
    const productId =
      typeof body?.productId === "string" ? body.productId.trim() : "";
    const packName =
      typeof body?.packName === "string" ? body.packName.trim() : "";
    const colorId =
      typeof body?.colorId === "string" ? body.colorId.trim() : "";
    const colorName =
      typeof body?.colorName === "string" ? body.colorName.trim() : "";
    const colorValue =
      typeof body?.colorValue === "string" ? body.colorValue.trim() : "";

    if (
      name.length < 2 ||
      name.length > 100 ||
      !isEmail(email) ||
      email.length > 254 ||
      city.length < 2 ||
      city.length > 80 ||
      !Number.isInteger(requirement) ||
      requirement < 1 ||
      requirement > 100000 ||
      !Types.ObjectId.isValid(productId) ||
      packName.length > 100 ||
      colorId.length > 64 ||
      (colorId && !Types.ObjectId.isValid(colorId)) ||
      colorName.length > 100 ||
      colorValue.length > 30
    ) {
      return Response.json(
        { success: false, message: "Enter valid enquiry details." },
        { status: 400 },
      );
    }

    await connectDB();
    const product = await Product.findById(productId)
      .select("name sku active packOptions colors stock trackInventory outOfStock")
      .lean();
    if (!product || product.active === false) {
      return Response.json(
        { success: false, message: "This product is no longer available." },
        { status: 404 },
      );
    }

    const availablePacks = getAvailablePacks(product);
    const selectedPackName = availablePacks.length ? packName : "";
    if (
      (availablePacks.length &&
        (!selectedPackName || !availablePacks.includes(selectedPackName))) ||
      (!availablePacks.length && packName && packName !== "Single")
    ) {
      return Response.json(
        { success: false, message: "The selected pack is no longer available." },
        { status: 409 },
      );
    }

    const colors = getAvailableColors(product, selectedPackName);
    let selectedColor = null;
    if (colors.length) {
      selectedColor =
        colors.find(
          (color) => colorId && String(color._id) === colorId,
        ) ||
        colors.find(
          (color) =>
            color.name.trim() === colorName &&
            (!colorValue || String(color.value || "") === colorValue),
        );
      if (!selectedColor) {
        return Response.json(
          { success: false, message: "The selected color is no longer available." },
          { status: 409 },
        );
      }
    } else if (colorId || colorName) {
      return Response.json(
        { success: false, message: "The selected color is no longer available." },
        { status: 409 },
      );
    }

    if (product.outOfStock) {
      return Response.json(
        { success: false, message: "This product is marked out of stock." },
        { status: 409 },
      );
    }

    const availableStock = getVariantStock(product, {
      packName: selectedPackName,
      colorId: selectedColor?._id ? String(selectedColor._id) : "",
      colorName: selectedColor?.name || "",
      colorValue: selectedColor?.value || "",
    });
    if (
      product.trackInventory !== false &&
      requirement <= availableStock
    ) {
      return Response.json(
        {
          success: false,
          message: `This quantity is now available. There are ${availableStock} in stock; please add it to your cart.`,
        },
        { status: 409 },
      );
    }

    await sendStockEnquiry({
      name,
      email,
      city,
      requirement,
      productId: String(product._id),
      productName: product.name,
      sku: product.sku,
      packName: selectedPackName,
      colorId: selectedColor?._id ? String(selectedColor._id) : "",
      colorName: selectedColor?.name || "",
      availableStock: availableStock ?? "Unlimited",
    });

    return Response.json({ success: true });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json(
        { success: false, message: "Invalid enquiry request." },
        { status: 400 },
      );
    }
    console.error("STOCK ENQUIRY ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to send your enquiry right now." },
      { status: 500 },
    );
  }
}
