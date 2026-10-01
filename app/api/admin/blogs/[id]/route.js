import { isValidObjectId } from "mongoose";
import { requireAdmin } from "@/lib/adminAuth";
import Blog from "@/models/Blog";
import { validateBlogPost } from "@/lib/blogs";

function adminRequired(auth) {
  return Response.json(
    { success: false, message: auth.status === 401 ? "Sign in with an administrator account to manage blog posts." : "Administrator access is required." },
    { status: auth.status },
  );
}

export async function PUT(request, { params }) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) return adminRequired(auth);

    const { id } = await params;
    if (!isValidObjectId(id)) return Response.json({ success: false, message: "Invalid blog post id." }, { status: 400 });

    const parsed = validateBlogPost(await request.json());
    if (parsed.error) return Response.json({ success: false, message: parsed.error }, { status: 400 });

    const current = await Blog.findById(id);
    if (!current) return Response.json({ success: false, message: "Blog post not found." }, { status: 404 });

    const publishedAt = parsed.value.status === "published"
      ? current.publishedAt || new Date()
      : null;
    Object.assign(current, parsed.value, { publishedAt });
    await current.save();
    return Response.json({ success: true, post: current });
  } catch (error) {
    if (error?.code === 11000) {
      return Response.json({ success: false, message: "That URL slug is already in use." }, { status: 409 });
    }
    console.error("ADMIN BLOG UPDATE ERROR:", error);
    return Response.json({ success: false, message: "Unable to update this blog post." }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) return adminRequired(auth);

    const { id } = await params;
    if (!isValidObjectId(id)) return Response.json({ success: false, message: "Invalid blog post id." }, { status: 400 });

    const post = await Blog.findByIdAndDelete(id);
    if (!post) return Response.json({ success: false, message: "Blog post not found." }, { status: 404 });
    return Response.json({ success: true });
  } catch (error) {
    console.error("ADMIN BLOG DELETE ERROR:", error);
    return Response.json({ success: false, message: "Unable to delete this blog post." }, { status: 500 });
  }
}