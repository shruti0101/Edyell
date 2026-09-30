import { connectDB } from "@/lib/db";
import User from "@/models/User";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

export async function PATCH(request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return Response.json(
      { success: false, message: "Please sign in to update your profile." },
      { status: 401 },
    );
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return Response.json(
      { success: false, message: "Your session has expired. Please sign in again." },
      { status: 401 },
    );
  }

  try {
    const { name, email, phone = "" } = await request.json();
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const cleanPhone = typeof phone === "string" ? phone.trim() : "";

    if (!cleanName || !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      return Response.json(
        { success: false, message: "Enter a name and a valid email address." },
        { status: 400 },
      );
    }

    if (cleanPhone.length > 30) {
      return Response.json(
        { success: false, message: "Phone number must be 30 characters or fewer." },
        { status: 400 },
      );
    }

    await connectDB();

    const existingUser = await User.findOne({
      email: cleanEmail,
      _id: { $ne: decoded.userId },
    });

    if (existingUser) {
      return Response.json(
        { success: false, message: "That email address is already in use." 
            
        },
        { status: 409 },
      );
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      return Response.json(
        { success: false, message: "Account not found." },
        { status: 404 },
      );
    }

    user.name = cleanName;
    user.email = cleanEmail;
    user.phone = cleanPhone;
    await user.save();

    return Response.json({
      success: true,
      user: {
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    if (error?.code === 11000) {
      return Response.json(
        { success: false, message: "That email address is already in use." },
        { status: 409 },
      );
    }

    console.error("PROFILE UPDATE ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to update your profile right now." },
      { status: 500 },
    );
  }
}