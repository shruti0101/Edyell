import { connectDB } from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function POST(req) {
  try {
    await connectDB();

    const { name, email, phone, password } = await req.json();
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const cleanPhone = typeof phone === "string" ? phone.trim() : "";

    // Check required fields
    if (!cleanName || !cleanEmail || !cleanPhone || !password) {
      return Response.json(
        {
          success: false,
          message: "Name, email, mobile number and password are required",
        },
        {
          status: 400,
        }
      );
    }

    const phoneDigits = cleanPhone.replace(/\D/g, "");
    if (!/^[+]?[0-9() -]{7,20}$/.test(cleanPhone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
      return Response.json(
        {
          success: false,
          message: "Enter a valid mobile number with 7 to 15 digits",
        },
        {
          status: 400,
        }
      );
    }

    // Check password length
    if (password.length < 6) {
      return Response.json(
        {
          success: false,
          message: "Password must be at least 6 characters",
        },
        {
          status: 400,
        }
      );
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      email: cleanEmail,
    });

    if (existingUser) {
      return Response.json(
        {
          success: false,
          message: "Email is already registered",
        },
        {
          status: 400,
        }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      password: hashedPassword,
      role: "user",
    });

    return Response.json(
      {
        success: true,
        message: "Registration successful",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
        },
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error("REGISTER ERROR:", error);

    return Response.json(
      {
        success: false,
        message: "Something went wrong",
      },
      {
        status: 500,
      }
    );
  }
}











