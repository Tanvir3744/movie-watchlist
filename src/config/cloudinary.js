import dotenv from "dotenv";
import { v2 as cloudinary } from "cloudinary";

// POSTER UPLOAD (Step 3): configure the Cloudinary SDK once, here.
// The three values come from .env (local) or the host's env settings (Vercel).
// The API secret must never reach the frontend or git.
dotenv.config();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true, // always return https:// URLs
});

// Warn early instead of failing mysteriously on the first upload.
if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    console.warn("Cloudinary env variables are missing: poster uploads will fail with 502.");
}

export default cloudinary;
