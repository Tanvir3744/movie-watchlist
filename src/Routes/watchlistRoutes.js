import express from "express";
import authMiddleware from "../middleware/auth.js";
import {createWatchlist, getWatchlistItems} from '../controller/watchlistController.js';
const router = express.Router();

router.post("/create-watchlist", authMiddleware, createWatchlist);
router.get("/get-watchlist", authMiddleware, getWatchlistItems);

export default router;