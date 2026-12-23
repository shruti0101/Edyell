import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: { type: String, required: true, trim: true },
    sku: { type: String, default: "", trim: true },
    image: { type: String, default: "" },
    packName: { type: String, default: "", trim: true },
    colorId: { type: String, default: "", trim: true },
    colorName: { type: String, default: "", trim: true },
    colorValue: { type: String, default: "", trim: true },
    unitPricePaise: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotalPaise: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    customer: {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, required: true, trim: true },
    },
    shippingAddress: {
      addressLine1: { type: String, required: true, trim: true },
      addressLine2: { type: String, default: "", trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      postalCode: { type: String, required: true, trim: true },
      country: { type: String, required: true, trim: true },
    },
    items: { type: [orderItemSchema], required: true },
    currency: { type: String, required: true, default: "INR" },
    subtotalPaise: { type: Number, required: true, min: 0 },
    discountPaise: { type: Number, required: true, default: 0, min: 0 },
    couponCode: { type: String, default: "", trim: true, uppercase: true },
    totalPaise: { type: Number, required: true, min: 0 },
    orderNumber: { type: Number, unique: true, sparse: true, min: 1, index: true },
    checkoutAttemptId: {
      type: String,
      default: "",
      trim: true,
      maxlength: 128,
      unique: true,
      sparse: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["payment_pending", "paid", "payment_failed"],
      default: "payment_pending",
      index: true,
    },
    fulfillmentStatus: {
      type: String,
      enum: ["processing", "completed", "refunded"],
      default: "processing",
      index: true,
    },
    trackingNumber: { type: String, default: "", trim: true, maxlength: 100 },
    deletedAt: {
      type: Date,
      default: null,
      index: true,
    },
    payment: {
      gateway: { type: String, default: "razorpay" },
      razorpayOrderId: { type: String, default: "" },
      razorpayPaymentId: { type: String, default: "" },
    },
    shipway: {
      status: {
        type: String,
        enum: ["pending", "syncing", "sent", "failed"],
        default: "pending",
      },
      orderId: { type: String, default: "" },
      ewaybill: { type: String, default: "", trim: true, maxlength: 50 },
      message: { type: String, default: "", maxlength: 500 },
      lastAttemptAt: { type: Date, default: null },
      syncedAt: { type: Date, default: null },
    },
  },
  { timestamps: true },
);

export default mongoose.models.Order || mongoose.model("Order", orderSchema);
