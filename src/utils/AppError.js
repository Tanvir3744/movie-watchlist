// POSTER UPLOAD: a small error class that carries an HTTP status code.
// Throw it anywhere (service, middleware, multer fileFilter) and the
// errorHandler middleware turns it into a JSON response with that status.
// Express 5 forwards errors thrown in async handlers to errorHandler
// automatically, so no try/catch is needed just to pass them on.
export class AppError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.name = "AppError";
        this.statusCode = statusCode;
    }
}
