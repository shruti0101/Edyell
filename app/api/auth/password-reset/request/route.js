import { createHash, randomBytes } from "node:crypto";
import { connectDB } from "@/lib/db";
import { sendPasswordResetLink } from "@/lib/email";
import PasswordReset from "@/models/PasswordReset";
import User from "@/models/User";

const genericMessage = "If an account exists for that email, a reset link has been sent.";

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
      return Response.json({ message: genericMessage });
    }

    const existingReset = await PasswordReset.findOne({ email });
    if (existingReset && Date.now() - existingReset.requestedAt.getTime() < 60_000) {
      return Response.json({ message: genericMessage });
    }

    const token = randomBytes(32).toString("hex");
    const now = new Date();
    await PasswordReset.findOneAndUpdate(
      { email },
      {
        tokenHash: createHash("sha256").update(token).digest("hex"),
        requestedAt: now,
        expiresAt: new Date(now.getTime() + 30 * 60_000),
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;
    const resetUrl = new URL("/forgot-password", baseUrl);
    resetUrl.searchParams.set("email", email);
    resetUrl.searchParams.set("token", token);

    try {
      await sendPasswordResetLink(email, resetUrl.toString());
    } catch (error) {
      await PasswordReset.deleteOne({ email });
      console.error("PASSWORD RESET EMAIL ERROR:", error);
    }

    return Response.json({ message: genericMessage });
  } catch (error) {
    console.error("PASSWORD RESET REQUEST ERROR:", error);
    return Response.json({ message: "Unable to process the request right now." }, { status: 500 });
  }
}