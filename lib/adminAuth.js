import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export async function requireAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) return { authorized: false, status: 401 };

  let decoded;
  try {

  
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return { authorized: false, status: 401 };
  }

  await connectDB();
  const user = await User.findById(decoded.userId).select("role");

  
  if (!user || user.role !== "admin") {
    return { authorized: false, status: 403 };
  }

  return { authorized: true };
}