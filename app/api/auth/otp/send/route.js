import { createHash, randomInt } from "node:crypto";
import { connectDB } from "@/lib/db";
import { sendLoginCode } from "@/lib/email";
import EmailOtp from "@/models/EmailOtp";
import User from "@/models/User";

function hashCode(email, code) {
  return createHash("sha256")
    .update(`${email}:${code}:${process.env.JWT_SECRET}`)
    .digest("hex");
}

export async function POST(req) {
  try {
    const { email: inputEmail } = await req.json();
    const email = inputEmail?.trim().toLowerCase();

    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return Response.json({ message: "Enter a valid email address." }, { status: 400 });
    }

    await connectDB();
    const user = await User.findOne({ email });

    if (!user) {
      return Response.json({ message: "If an account exists, a sign-in code has been sent." });
    }

    const existingOtp = await EmailOtp.findOne({ email });
    if (existingOtp && Date.now() - existingOtp.lastSentAt.getTime() < 60_000) {
      return Response.json(
        { message: "Please wait a minute before requesting another code." },
        { status: 429 }
      );
    }

    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    const now = new Date();
    await EmailOtp.findOneAndUpdate(
      { email },
      {
        codeHash: hashCode(email, code),
        attempts: 0,
        lastSentAt: now,
        expiresAt: new Date(now.getTime() + 10 * 60_000),
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );

    try {
      await sendLoginCode(email, code);
    } catch (error) {
      await EmailOtp.deleteOne({ email });
      throw error;
    }

    return Response.json({ message: "If an account exists, a sign-in code has been sent." });
  } catch (error) {
    console.error("OTP SEND ERROR:", error);
    return Response.json({ message: "Unable to send a sign-in code right now." }, { status: 500 });
  }
}