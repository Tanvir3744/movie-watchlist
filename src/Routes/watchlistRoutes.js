import express from "express";
import authMiddleware from "../middleware/auth.js";
import {createWatchlist, deleteWatchlistItem, getWatchlistItems, updateWatchlistItem} from '../controller/watchlistController.js';
const router = express.Router();

router.post("/create-watchlist", authMiddleware, createWatchlist);
router.get("/get-watchlist", authMiddleware, getWatchlistItems);
router.put("/update-watchlist/:id", authMiddleware, updateWatchlistItem);
router.delete("/delete-watchlist/:id", authMiddleware, deleteWatchlistItem);

export default router;