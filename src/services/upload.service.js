import crypto from "node:crypto";
import { fileTypeFromBuffer } from "file-type";
import cloudinary from "../config/cloudinary.js";
import { AppError } from "../utils/AppError.js";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const uploadImage = async (buffer, { folder }) => {
    const type = await fileTypeFromBuffer(buffer);
    if (!type || !ALLOWED_MIME_TYPES.includes(type.mime)) {
        throw new AppError(415, "Only JPEG, PNG or WebP images are allowed");
    }

    try {
        const result = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder,
                    resource_type: "image",
                    public_id: crypto.randomUUID(),
                },
                (error, uploadResult) => (error ? reject(error) : resolve(uploadResult))
            );
            stream.end(buffer); // send the bytes
        });

        return {
            publicId: result.public_id, // includes the folder, e.g. "movie-server/posters/<uuid>"
            url: result.secure_url,
            width: result.width,
            height: result.height,
        };
    } catch (error) {
        console.error("Cloudinary upload failed:", error);
        throw new AppError(502, "Image upload failed");
    }
};


export const deleteImage = async (publicId) => {
    if (!publicId) return;
    try {
        await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
    } catch (error) {
        console.error(`Cloudinary delete failed for ${publicId}:`, error);
    }
};
