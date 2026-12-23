import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/adminAuth";
import NavigationSettings from "@/models/NavigationSettings";

const DEFAULT_LINKS = [
  { label: "About Us", href: "/about-us", enabled: true },
];

const adminRequired = (auth) =>
  Response.json(
    {
      success: false,
      message:
        auth.status === 401
          ? "Sign in with an administrator account to manage navigation links."
          : "Administrator access is required.",
    },
    { status: auth.status },
  );

export async function GET(request) {
  try {
    const manageLinks =
      new URL(request.url).searchParams.get("manage") === "true";
    if (manageLinks) {
      const auth = await requireAdmin();
      if (!auth.authorized) return adminRequired(auth);
    } else {
      await connectDB();
    }

    const settings = await NavigationSettings.findOneAndUpdate(
      { _id: "navbar" },
      { $setOnInsert: { links: DEFAULT_LINKS } },
      { returnDocument: "after", upsert: true, setDefaultsOnInsert: true },
    ).lean();

    return Response.json({
      success: true,
      links: manageLinks
        ? settings.links
        : settings.links.filter((link) => link.enabled),
    });
  } catch (error) {
    console.error("NAVIGATION GET ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to load navigation links." },
      { status: 500 },
    );
  }
}

export async function PUT(request) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) return adminRequired(auth);

    const { links } = await request.json();
    if (!Array.isArray(links) || links.length > 30) {
      return Response.json(
        { success: false, message: "Provide up to 30 navigation links." },
        { status: 400 },
      );
    }

    const normalizedLinks = [];
    for (const link of links) {
      const label = typeof link?.label === "string" ? link.label.trim() : "";
      const href = typeof link?.href === "string" ? link.href.trim() : "";

      if (
        !label ||
        label.length > 60 ||
        !href ||
        href.length > 200 ||
        !href.startsWith("/") ||
        href.startsWith("//") ||
        href.includes("\\") ||
        typeof link.enabled !== "boolean"
      ) {
        return Response.json(
          {
            success: false,
            message:
              "Each link needs a label, an internal page path, and a visibility setting.",
          },
          { status: 400 },
        );
      }

      normalizedLinks.push({ label, href, enabled: link.enabled });
    }

    const settings = await NavigationSettings.findOneAndUpdate(
      { _id: "navbar" },
      { $set: { links: normalizedLinks } },
      { returnDocument: "after", upsert: true, runValidators: true },
    ).lean();

    return Response.json({ success: true, links: settings.links });
  } catch (error) {
    console.error("NAVIGATION PUT ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to save navigation links." },
      { status: 500 },
    );
  }
}
