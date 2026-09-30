import { requireAdmin } from "@/lib/adminAuth";
import User from "@/models/User";

export async function GET(request) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return Response.json(
        { success: false, message: "Administrator access is required." },
        { status: auth.status },
      );
    }

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(1, Number.parseInt(searchParams.get("limit") || "25", 10)));
    const search = (searchParams.get("search") || "").trim().slice(0, 100);
    const filter = { role: "user" };

    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
        { phone: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const [customers, total] = await Promise.all([
      User.find(filter)
        .select("name email phone role createdAt updatedAt")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    return Response.json({
      success: true,
      customers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("ADMIN CUSTOMERS GET ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to load customers." },
      { status: 500 },
    );
  }
}