import { prisma } from "../config/db.js";
import { uploadImage, deleteImage } from "../services/upload.service.js";

const POSTER_FOLDER = "movie-server/posters";



const getSingleMovie = async (req, res) => {
  const {id} = req.validatedParams;
  
  const movie = await prisma.movie.findUnique({
    where: {id}, 
    include: {
      creator: {
        select: {id: true, name : true}
      },
       _count: {
          select: {watchlistItems: true}
       }
    }
  });

   if (!movie) {
    return res.status(404).json({ message: "Movie not found" });
  }

  return res.status(200).json({ status: "success", data: movie });
};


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

const uploadMoviePoster = async (req, res) => {
  const movieId = req.validatedParams.id;

  if (!req.file) {
    return res.status(400).json({ message: "Poster image is required" });
  }

  const movie = await prisma.movie.findUnique({
    where: { id: movieId },
    select: { id: true, posterPublicId: true },
  });
  
  if (!movie) {
    return res.status(404).json({ message: "Movie not found" });
  }


  const poster = await uploadImage(req.file.buffer, { folder: POSTER_FOLDER });

  let updatedMovie;
  try {
    updatedMovie = await prisma.movie.update({
      where: { id: movieId },
      data: {
        posterPublicId: poster.publicId,
        posterUrl: poster.url,
        posterWidth: poster.width,
        posterHeight: poster.height,
      },
    });
  } catch (error) {
    await deleteImage(poster.publicId);
    throw error;
  }

  await deleteImage(movie.posterPublicId);

  return res.status(200).json({ status: "success", data: updatedMovie });
};


const deleteMoviePoster = async (req, res) => {
  const movieId = req.validatedParams.id;

  const movie = await prisma.movie.findUnique({ where: { id: movieId } });
  if (!movie) {
    return res.status(404).json({ message: "Movie not found" });
  }

  if (!movie.posterUrl && !movie.posterPublicId) {
    return res.status(200).json({ status: "success", data: movie });
  }

  const updatedMovie = await prisma.movie.update({
    where: { id: movieId },
    data: { posterPublicId: null, posterUrl: null, posterWidth: null, posterHeight: null },
  });


  await deleteImage(movie.posterPublicId);

  return res.status(200).json({ status: "success", data: updatedMovie });
};

export { getSingleMovie, getAllMovies, uploadMoviePoster, deleteMoviePoster };
