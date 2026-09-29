import { randomBytes } from "node:crypto";
import { OAuth2Client } from "google-auth-library";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { createAuthSession } from "@/lib/auth";
import User from "@/models/User";

export async function POST(req) {
  try {
    const { credential } = await req.json();
    const clientId = process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId || !credential) {
      return Response.json({ message: "Google sign-up is not configured." }, { status: 503 });
    }

    const client = new OAuth2Client(clientId);
    let ticket;
    try {
      ticket = await client.verifyIdToken({ idToken: credential, audience: clientId });
    } catch {
      return Response.json({ message: "Google sign-in could not be verified." }, { status: 401 });
    }
    const payload = ticket.getPayload();
    if (!payload?.email || payload.email_verified !== true) {
      return Response.json({ message: "Google could not verify this email address." }, { status: 401 });
    }

    await connectDB();
    const email = payload.email.toLowerCase();
    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name: payload.name || email.split("@")[0],
        email,
        password: await bcrypt.hash(randomBytes(32).toString("hex"), 10),
        role: "user",
      });
    }

    await createAuthSession(user);
    return Response.json({
      success: true,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error("GOOGLE AUTH ERROR:", error);
    return Response.json({ message: "Google sign-up could not be completed." }, { status: 500 });
  }
}