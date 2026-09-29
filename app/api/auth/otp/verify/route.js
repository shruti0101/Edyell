import { createHash, timingSafeEqual } from "node:crypto";
import { connectDB } from "@/lib/db";
import { createAuthSession } from "@/lib/auth";
import EmailOtp from "@/models/EmailOtp";
import User from "@/models/User";

function hashCode(email, code) {
  return createHash("sha256")
    .update(`${email}:${code}:${process.env.JWT_SECRET}`)
    .digest("hex");
}

export async function POST(req) {
  try {
    const { email: inputEmail, code } = await req.json();
    const email = inputEmail?.trim().toLowerCase();

    if (!email || !/^\d{6}$/.test(code || "")) {
      return Response.json({ message: "Enter your email and the 6-digit code." }, { status: 400 });
    }

    await connectDB();
    const otp = await EmailOtp.findOne({ email });
    if (!otp || otp.expiresAt <= new Date() || otp.attempts >= 5) {
      if (otp && (otp.expiresAt <= new Date() || otp.attempts >= 5)) {
        await EmailOtp.deleteOne({ email });
      }
      return Response.json({ message: "That code is invalid or expired. Request a new one." }, { status: 401 });
    }

    const submittedHash = Buffer.from(hashCode(email, code), "hex");
    const storedHash = Buffer.from(otp.codeHash, "hex");
    if (!timingSafeEqual(submittedHash, storedHash)) {
      otp.attempts += 1;
      await otp.save();
      return Response.json({ message: "That code is invalid or expired." }, { status: 401 });
    }

    const user = await User.findOne({ email });
    await EmailOtp.deleteOne({ email });
    if (!user) {
      return Response.json({ message: "That code is invalid or expired." }, { status: 401 });
    }

    await createAuthSession(user);
    return Response.json({
      success: true,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error("OTP VERIFY ERROR:", error);
    return Response.json({ message: "Unable to verify the code right now." }, { status: 500 });
  }
}