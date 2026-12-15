import { z } from "zod";

const updateWatchlistItemSchema = z.object({
  //   movieId: z.string().uuid({
  //     error: (iss) => (iss.input === undefined ? {message: "movieId is required"}: {message: "Invalid Movie id"})
  //   }),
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
  userId: z.string().uuid({
    error: (iss) =>
      iss.input === undefined
        ? { message: "userId is required" }
        : { message: "Invalid User id" },
  }),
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

export { updateWatchlistItemSchema, createWatchlistItemSchema };
