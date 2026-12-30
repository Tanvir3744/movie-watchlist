import { z } from "zod";

const updateWatchlistItemSchema = z.object({
  status: z.enum(["PLANNED", "WATCHING", "WATCHED"], {
    error: () => ({ message: `Invalid Value for status` }),
  }),
  rating: z.coerce
    .number()
    .int("Rating must be a number")
    .min(1, { message: "Rating must be a positive integer" })
    .max(10, { message: "Rating must be a number between 1 and 10" })
    .optional(),
});

// create watchlist item schema ;
const createWatchlistItemSchema = z.object({
  movieId: z.string().uuid({
    error: (iss) =>
      iss.input === undefined
        ? { message: "movieId is required" }
        : { message: "Invalid Movie id" },
  }),
  // No userId here: the controller takes the user from the session (req.user.id)
  // Optional: the controller defaults it to "PLANNED"
  status: z
    .enum(["PLANNED", "WATCHING", "WATCHED"], {
      error: () => ({ message: `Invalid Value for status` }),
    })
    .optional(),
  rating: z.coerce
    .number()
    .int("Rating must be a number")
    .min(1, { message: "Rating must be a positive integer" })
    .max(10, { message: "Rating must be a number between 1 and 10" })
    .optional(),
});

export { updateWatchlistItemSchema, createWatchlistItemSchema };
