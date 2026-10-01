import { requireAdmin } from "@/lib/adminAuth";
import { validateBlogPost } from "@/lib/blogs";
import Blog from "@/models/Blog";

function adminRequired(auth) {
  return Response.json(
    { success: false, message: auth.status === 401 ? "Sign in with an administrator account to manage blog posts." : "Administrator access is required." },
    { status: auth.status },
  );
}

export async function GET() {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) return adminRequired(auth);

    const posts = await Blog.find().sort({ updatedAt: -1 }).lean();
    return Response.json({ success: true, posts });
  } catch (error) {
    console.error("ADMIN BLOGS GET ERROR:", error);
    return Response.json({ success: false, message: "Unable to load blog posts." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) return adminRequired(auth);

    const parsed = validateBlogPost(await request.json());
    if (parsed.error) return Response.json({ success: false, message: parsed.error }, { status: 400 });

    const post = await Blog.create({
      ...parsed.value,
      publishedAt: parsed.value.status === "published" ? new Date() : null,
    });
    return Response.json({ success: true, post }, { status: 201 });
  } catch (error) {
    if (error?.code === 11000) {
      return Response.json({ success: false, message: "That URL slug is already in use." }, { status: 409 });
    }
    console.error("ADMIN BLOGS POST ERROR:", error);
    return Response.json({ success: false, message: "Unable to create this blog post." }, { status: 500 });
  }
}