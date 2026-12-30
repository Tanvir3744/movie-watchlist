import express from "express";
import authMiddleware from "../middleware/auth.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { updateWatchlistItemSchema, createWatchlistItemSchema } from "../validators/watchlist_items_validation.js";
import {createWatchlist, deleteWatchlistItem, getWatchlistItems, updateWatchlistItem} from '../controller/watchlistController.js';
const router = express.Router();

// authMiddleware first: check who the user is (401) before validating the body (400)
router.post("/create-watchlist", authMiddleware, validateRequest(createWatchlistItemSchema), createWatchlist);
router.get("/get-watchlist", authMiddleware, getWatchlistItems);
router.put("/update-watchlist/:id", authMiddleware, validateRequest(updateWatchlistItemSchema), updateWatchlistItem);
router.delete("/delete-watchlist/:id", authMiddleware, deleteWatchlistItem);

export default router;