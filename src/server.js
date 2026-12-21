import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import movieRoutes from './Routes/movieRoutes.js';
import authRoutes from "./Routes/authRoutes.js";
import watchlistRoutes from "./Routes/watchlistRoutes.js";
import { disconnectDB } from "./config/db.js";
dotenv.config();

const app = express();

// STEP 0: Vercel (and most hosts) sit in front of the app as a proxy.
// Trusting one proxy hop makes req.ip the real visitor's IP instead of the
// proxy's, which rate limiting and logging need. "1" = trust exactly one hop,
// so a visitor can't fake their IP with their own X-Forwarded-For header.
app.set("trust proxy", 1);

//body parser middleware;
app.use(express.json());
app.use(express.urlencoded({extended: true}))
app.use(cookieParser());



// api routes
app.use('/api', movieRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/watchlist', watchlistRoutes);

// STEP 0: removed the "/authmid" test route. It was only for testing the
// auth middleware and it logged the full user record (incl. password hash).


// STEP 0: Vercel runs the app by importing this export and calling it once
// per request. It must be at the top level (not inside the "if" below).
export default app;


// STEP 0: Vercel sets VERCEL=1. Only start a long-running server and the
// process handlers on your own computer (or another normal server host).
// On Vercel there is no server to start, and process.exit() in these handlers
// would kill the function in the middle of other requests.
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
