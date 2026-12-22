import { z } from "zod";

const getMoviesQuerySchema = z.object({
  page: z.coerce
    .number()
    .int("page must be a whole number")
    .min(1, "page must be 1 or more")
    .default(1),
  limit: z.coerce
    .number()
    .int("limit must be a whole number")
    .min(1, "limit must be 1 or more")
    .max(100, "limit must be at most 100")
    .default(20),
});

export {getMoviesQuerySchema};