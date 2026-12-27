import multer from "multer";
import { AppError } from "../utils/AppError.js";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 3 * 1024 * 1024, // 3 MB; bigger -> MulterError LIMIT_FILE_SIZE -> 413
        files: 1,                  // more -> LIMIT_FILE_COUNT -> 400
    },

    fileFilter: (req, file, cb) => {
        if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new AppError(415, "Only JPEG, PNG or WebP images are allowed"));
        }
    },
});



const acceptOneFile = upload.any();

export const uploadPoster = (req, res, next) => {
    acceptOneFile(req, res, (err) => {
        if (err) return next(err);      // multer errors -> errorHandler
        req.file = req.files?.[0];      // undefined if no file -> controller sends 400
        next();
    });
};
