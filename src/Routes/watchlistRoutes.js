import express from "express";
import authMiddleware from "../middleware/auth.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { updateWatchlistItemSchema, createWatchlistItemSchema } from "../validators/watchlist_items_validation.js";
import {createWatchlist, deleteWatchlistItem, getWatchlistItems, updateWatchlistItem} from '../controller/watchlistController.js';
const router = express.Router();

router.post("/create-watchlist", validateRequest(createWatchlistItemSchema), authMiddleware, createWatchlist);
router.get("/get-watchlist", authMiddleware, getWatchlistItems);
router.put("/update-watchlist/:id", validateRequest(updateWatchlistItemSchema), authMiddleware, updateWatchlistItem);
router.delete("/delete-watchlist/:id", authMiddleware, deleteWatchlistItem);

export default router;