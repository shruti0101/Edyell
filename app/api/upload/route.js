
import { NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getR2Config } from "@/lib/r2";
import { v4 as uuid } from "uuid";

export async function POST(req) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("files");

    if (files.length === 0) {
      return NextResponse.json(
        { success: false, message: "No files uploaded" },
        { status: 400 },
      );
    }

    if (files.length > 10) {
      return NextResponse.json(
        { success: false, message: "You can upload at most 10 files at a time." },
        { status: 400 },
      );
    }

    const r2 = getR2Config();
    const uploadedUrls = [];

    for (const file of files) {
      if (!file || typeof file.arrayBuffer !== "function" || !file.size) {
        return NextResponse.json(
          { success: false, message: "An uploaded file is empty or invalid." },
          { status: 400 },
        );
      }

      if (file.type.startsWith("image/")) {
        const buffer = Buffer.from(await file.arrayBuffer());
        const extension = file.name.split(".").pop()?.toLowerCase();
        const suffix =
          extension && /^[a-z0-9]{1,10}$/.test(extension)
            ? `.${extension}`
            : "";
        const key = `uploads/${uuid()}${suffix}`;

        await r2.client.send(
          new PutObjectCommand({
            Bucket: r2.bucketName,
            Key: key,
            Body: buffer,
            ContentType: file.type,
            CacheControl: "public, max-age=31536000, immutable",
          }),
        );

        uploadedUrls.push(`${r2.publicUrl}/${key}`);
        continue;
      }

      if (file.type.startsWith("video/")) {
        const extension = file.name.split(".").pop()?.toLowerCase();
        if (!extension || !/^[a-z0-9]{1,10}$/.test(extension)) {
          return NextResponse.json(
            { success: false, message: "The video file extension is invalid." },
            { status: 400 },
          );
        }

        const key = `uploads/${uuid()}.${extension}`;
        await r2.client.send(
          new PutObjectCommand({
            Bucket: r2.bucketName,
            Key: key,
            Body: Buffer.from(await file.arrayBuffer()),
            ContentType: file.type,
            CacheControl: "public, max-age=31536000, immutable",
          }),
        );

        
        uploadedUrls.push(`${r2.publicUrl}/${key}`);
        continue;
      }

      return NextResponse.json(
        { success: false, message: "Only image and video files are supported." },
        { status: 415 },
      );
    }

    return NextResponse.json({
      success: true,
      urls: uploadedUrls,
    });
  } catch (error) {
    console.error("R2 upload error:", error);

    if (
      error instanceof Error &&
      error.message.startsWith("Missing R2 configuration:")
    ) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Upload failed. Check the server logs for details.",
      },
      { status: 500 },
    );
  }
}

