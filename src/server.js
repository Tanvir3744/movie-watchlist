import express from "express";
import dotenv from "dotenv";
import cors from 'cors';
import cookieParser from "cookie-parser";
import movieRoutes from './Routes/movieRoutes.js';
import authRoutes from "./Routes/authRoutes.js";
import watchlistRoutes from "./Routes/watchlistRoutes.js";
import { disconnectDB } from "./config/db.js";
// POSTER UPLOAD: central error handler (AppError, multer errors, 500s)
import { errorHandler } from "./middleware/errorHandler.js";
dotenv.config();

const app = express();

app.set("trust proxy", 1);

//body parser middleware;
app.use(express.json());
app.use(express.urlencoded({extended: true}))
app.use(cookieParser());

app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}))



// api routes
app.use('/api/auth', authRoutes);
app.use('/api/watchlist', watchlistRoutes);
app.use('/api', movieRoutes);


app.use(errorHandler);

export default app;


if (!process.env.VERCEL) {
    const PORT = process.env.PORT || 5001;

    const server = app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });

    // handle unhandled promise rejections error (e.g database connection errors);
    process.on('unhandledRejection', (error) => {
        console.error('Unhandled Rejection:', error);
        server.close(async () => {
            await disconnectDB();
            process.exit(1); // exit the process with an error code;
        });
    });

    // handle uncaught exceptions error (e.g syntax errors);
    process.on('uncaughtException', async (error) => {
        console.error('Uncaught Exception:', error);
        await disconnectDB(); // disconnect from the database before exiting;
        process.exit(1); // exit the process with an error code;
    });

    // grancefully shutdown the server on receiving termination signals (e.g SIGINT, SIGTERM);
    process.on('SIGTERM', async () => {
        console.log('SIGTERM signal received. Shutting down gracefully...');
        server.close(async () => {
            await disconnectDB(); // disconnect from the database before exiting;
            process.exit(0); // exit the process with a success code;
        });
    });
}
