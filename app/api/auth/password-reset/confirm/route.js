import { createHash, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import PasswordReset from "@/models/PasswordReset";
import User from "@/models/User";

export async function POST(req) {
  try {
    const { email: inputEmail, token, password } = await req.json();
    const email = inputEmail?.trim().toLowerCase();

    if (!email || !/^[a-f\d]{64}$/i.test(token || "")) {
      return Response.json({ message: "This reset link is invalid or expired." }, { status: 400 });
    }
    if (typeof password !== "string" || password.length < 6) {
      return Response.json({ message: "Password must be at least 6 characters." }, { status: 400 });
    }

    await connectDB();
    const reset = await PasswordReset.findOne({ email });
    if (!reset || reset.expiresAt <= new Date()) {
      return Response.json({ message: "This reset link is invalid or expired." }, { status: 400 });
    }

    const submittedHash = Buffer.from(createHash("sha256").update(token).digest("hex"), "hex");
    const storedHash = Buffer.from(reset.tokenHash, "hex");
    if (!timingSafeEqual(submittedHash, storedHash)) {
      return Response.json({ message: "This reset link is invalid or expired." }, { status: 400 });
    }

    const user = await User.findOne({ email });
    if (!user) {
      await PasswordReset.deleteOne({ email });
      return Response.json({ message: "This reset link is invalid or expired." }, { status: 400 });
    }

    user.password = await bcrypt.hash(password, 10);
    await user.save();
    await PasswordReset.deleteOne({ email });

    return Response.json({ success: true, message: "Password updated. You can now sign in." });
  } catch (error) {
    console.error("PASSWORD RESET CONFIRM ERROR:", error);
    return Response.json({ message: "Unable to reset your password right now." }, { status: 500 });
  }
}