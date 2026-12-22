
import { prisma } from "../config/db.js";

// GET /api/movies?page=1&limit=20
const getAllMovies = async (req, res) => {
  try {
    const { page, limit } = req.validatedQuery;

    const [movies, total] = await Promise.all([
      prisma.movie.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" }, 
        include: {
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
        total, 
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching movies:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export { getAllMovies };
