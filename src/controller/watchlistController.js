import { prisma } from "../config/db.js";

const createWatchlist = async (req, res) => {

  const { movieId, status, rating } = req.body;
  const userId = req.user.id;

  if (!movieId) {
    return res.status(400).json({ message: "Please provide movieId" });
  }


  // check the movie exists in the database or not ;
  const movie = await prisma.movie.findUnique({
    where: { id: movieId },
  });

  if (!movie) {
    return res.status(404).json({ message: "Movie not found" });
  }


  const existingWatchlist = await prisma.watchlist.findUnique({
    where: {
      userId_movieId: {
        userId: userId,
        movieId: movieId,
      },
    },
  });

  if (existingWatchlist) {
    return res
      .status(409)
      .json({ message: "Movie is already in the watchlist" });
  }


  let newWatchlist;
  try {
    newWatchlist = await prisma.watchlist.create({
      data: {
        movieId,
        userId,
        status: status || "PLANNED", // default to "PLANNED" if not provided
        rating: rating ?? null,
      },
    });
  } catch (error) {
    console.error("Error creating watchlist item:", error);
    throw error;
  }

  res.status(201).json({
    message: "successfully added to watchlist",
    data: newWatchlist,
  });
};


const getWatchlistItems = async (req, res) => {
    const userId = req.user.id;

    try {
        const watchlistItems = await prisma.watchlist.findMany({
            where :{userId: userId},
            include: {
                movie: true, // include the related movie details;
            },
            orderBy: { createdAt: "desc" }, // newest items first
        })
        res.status(200).json({message: "successfully retrived watchlist items", data: watchlistItems})
    }
    catch (error) {
        console.error("Error fetching watchlist items:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export { createWatchlist, getWatchlistItems };
