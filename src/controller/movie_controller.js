
import { prisma } from "../config/db.js";


// GET /api/movies — public: no authMiddleware, so anyone can see the movies.
const getAllMovies = async (req, res) => {
  // Validate the query string here instead of in validateRequest, because
  // validateRequest checks req.body, and in Express 5 req.query can't be replaced.
  const result = getMoviesQuerySchema.safeParse(req.query);

  if (!result.success) {
    return res.status(400).json({
      message: "Invalid query parameters",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  const { page, limit } = result.data;

  try {
    // Run both queries at the same time: one page of movies + the total count.
    const [movies, total] = await Promise.all([
      prisma.movie.findMany({
        skip: (page - 1) * limit, // e.g. page 2, limit 20 -> skip the first 20
        take: limit,
        orderBy: { createdAt: "desc" }, // newest first
        include: {
          // IMPORTANT: only pick safe fields from the creator.
          // "creator: true" would send the whole user row to anyone,
          // including their email and password hash.
          creator: {
            select: { id: true, name: true },
          },
        },
      }),
      prisma.movie.count(),
    ]);

    return res.status(200).json({
      status: "success",
      data: movies,
      pagination: {
        page,
        limit,
        total, // total number of movies in the database
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching movies:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export { getAllMovies };
