import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

export function proxy(request) {
  const token = request.cookies.get("token")?.value;

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (decoded && typeof decoded === "object" && decoded.role === "admin") {
        return NextResponse.next();
      }
    } catch {
      // Invalid or expired sessions must sign in again.
    }
  }

  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  matcher: "/admin/:path*",
};
