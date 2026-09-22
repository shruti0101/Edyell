import { connectDB } from "@/lib/db";
import Product from "@/models/product";

export async function GET() {
  try {
    await connectDB();
    const products = await Product.find({}, "name slug reviews").lean();
    const reviews = products.flatMap((product) =>
      (product.reviews || []).map((review) => ({
        ...review,
        productId: product._id,
        productName: product.name,
        productSlug: product.slug,
      }))
    );

    reviews.sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt));
    return Response.json(reviews);
  } catch (error) {
    console.error("GET ALL REVIEWS ERROR:", error);
    return Response.json({ success: false, message: "Failed to fetch reviews" }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    await connectDB();
    const body = await req.json();
    const { productId, reviewId, status, rating, text, name } = body;

    if (!productId || !reviewId) {
      return Response.json({ success: false, message: "Product and review are required" }, { status: 400 });
    }

    const product = await Product.findById(productId);
    const review = product?.reviews?.id(reviewId);

    if (!review) {
      return Response.json({ success: false, message: "Review not found" }, { status: 404 });
    }

    if (status && ["pending", "approved", "rejected"].includes(status)) review.status = status;
    if (name !== undefined) review.name = String(name).trim();
    if (text !== undefined) review.text = String(text).trim();
    if (rating !== undefined && Number.isInteger(Number(rating)) && Number(rating) >= 1 && Number(rating) <= 5) {
      review.rating = Number(rating);
    }

    await product.save();
    return Response.json({ success: true, review });
  } catch (error) {
    console.error("UPDATE REVIEW ERROR:", error);
    return Response.json({ success: false, message: "Failed to update review" }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    await connectDB();
    const { productId, reviewId } = await req.json();
    const product = await Product.findById(productId);

    if (!product?.reviews?.id(reviewId)) {
      return Response.json({ success: false, message: "Review not found" }, { status: 404 });
    }

    product.reviews.pull(reviewId);
    await product.save();
    return Response.json({ success: true });
  } catch (error) {
    console.error("DELETE REVIEW ERROR:", error);
    return Response.json({ success: false, message: "Failed to delete review" }, { status: 500 });
  }
}