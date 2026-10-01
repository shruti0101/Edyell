import { connectDB } from "@/lib/db";
import Blog from "@/models/Blog";

export async function GET() {
  try {
    await connectDB();
    const posts = await Blog.find({ status: "published" })
      .select(
        "title slug excerpt coverImage author category tags publishedAt createdAt",
      )
      .sort({ publishedAt: -1, createdAt: -1 })
      .lean();

    return Response.json(posts);
  } catch (error) {
    console.error("BLOGS GET ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to load blog posts." },
      { status: 500 },
    );
  }
}
