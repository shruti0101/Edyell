import { connectDB } from "@/lib/db";
import Product from "@/models/product";
import { NextResponse } from "next/server";

export async function GET(req, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const product = await Product.findById(id).select("reviews");

    if (!product) {
      return Response.json({ success: false, message: "Product not found" }, { status: 404 });
    }

    const reviews = (product.reviews || [])
      .filter((review) => review.status === "approved")
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return Response.json(reviews);
  } catch (error) {
    console.error("GET REVIEWS ERROR:", error);
    return Response.json({ success: false, message: "Failed to fetch reviews" }, { status: 500 });
  }
}

export async function POST(req, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();
    const name = String(body.name || "").trim();
    const text = String(body.text || "").trim();
    const rating = Number(body.rating);

    if (!name || !text || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return Response.json(
        { success: false, message: "Name, review text, and a rating from 1 to 5 are required" },
        { status: 400 }
      );
    }

    const product = await Product.findById(id);
    if (!product) {
      return Response.json({ success: false, message: "Product not found" }, { status: 404 });
    }

    if (!Array.isArray(product.reviews)) {
      product.reviews = [];
    }

    product.reviews.push({
      name,
      email: String(body.email || "").trim(),
      text,
      photo: String(body.photo || "").trim(),
      rating,
      status: "pending",
    });
    await product.save();

    return Response.json(
      { success: true, message: "Review submitted for approval" },
      { status: 201 }
    );
  } catch (error) {
    console.error("CREATE REVIEW ERROR:", error);
    return Response.json({ success: false, message: "Failed to submit review" }, { status: 500 });
  }
}







