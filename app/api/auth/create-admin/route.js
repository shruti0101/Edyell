import { connectDB } from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function POST() {
  try {
    await connectDB();

    const adminEmail = "admin@edyell.com";
    const adminPassword = "Admin@123";

    // Checking if admin already exists
    const existingAdmin = await User.findOne({
      email: adminEmail,
    });

    if (existingAdmin) {
      return Response.json(
        {
          success: false,
          message: "Admin already exists",
          email: existingAdmin.email,
          role: existingAdmin.role,
        },
        {
          status: 400,
        }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(
      adminPassword,
      10
    );

    // Create admin
    const admin = await User.create({
      name: "Admin",
      email: adminEmail,
      password: hashedPassword,
      role: "admin",
    });

    return Response.json(
      {
        success: true,
        message: "Admin created successfully",
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error("CREATE ADMIN ERROR:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to create admin",
      },
      {
        status: 500,
      }
    );

    
  }
}