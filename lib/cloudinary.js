
import { v2 as cloudinary } from "cloudinary";

const cloudName = process.env.CLOUD_NAME || process.env.cloud_name;
const apiKey = process.env.CLOUD_KEY || process.env.api_key;
const apiSecret = process.env.CLOUD_SECRET || process.env.api_secret;

if (cloudName || apiKey || apiSecret) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });
}

export default cloudinary;

