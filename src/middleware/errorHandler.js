import multer from "multer";
import { AppError } from "../utils/AppError.js";

export const errorHandler = (err, req, res, next) => {
    
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({ message: err.message });
    }

    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(413).json({ message: "Image must be 3 MB or smaller" });
        }
        if (err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE") {
            return res.status(400).json({ message: "Upload exactly one image file" });
        }
        return res.status(400).json({ message: "Invalid upload" });
    }

    // 3) Anything else is a bug or an outage: log it, but don't leak details.
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
};
