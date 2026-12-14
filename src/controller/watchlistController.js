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


const updateWatchlistItem = async (req, res) => {
    const { status, rating } = req.body || {};

    // find the watchlist item by id and userid to ensure the user is owner;
    const watchlistItem = await prisma.watchlist.findUnique({
        where: {
            id: req.params.id
        }
    });
    
    // if the watchlist item does not exist or the user is not the owner, return an error;
    if (!watchlistItem){
        return res.status(404).json({ message: "watchlist item not found"});
    };

    // check if the user is the owner of the watchlist item;
    if(watchlistItem.userId !== req.user.id){
        return res.status(403).json({message: "You are not authorized to update this watchlist items"});
    };

    let updateWatchlistItem = {};
    if( status) updateWatchlistItem.status = status;
    if( rating) updateWatchlistItem.rating = rating;

    try {
        const updatedWatchlistItem = await prisma.watchlist.update({
            where: {id: req.params.id},
            data: updateWatchlistItem
        })
        res.status(200).json({message: "successfully updated watchlist items"})
    }catch (error){
        console.error("Error updating watchlist item: ", error);
        res.status(500).json({message: "Internal server error"});
    }
};

const deleteWatchlistItem = async (req, res) => {
    // find movies by id watchlist item
    const watchlistItem = await prisma.watchlist.findUnique({
        where: {id: req.params.id},
    });

    if(!watchlistItem){
        return res.status(404).json({message: "watchlist item not foud"});
    };

    // check if the user is the owner of the watchlist item;
    if(watchlistItem.userId !== req.user.id){
        return res.status(403).json({message: "User is not authorized to delete this watchlist item"});
    };

    try{
        await prisma.watchlist.delete({
            where: {id: req.params.id}
        });
        res.status(200).json({message: "successfully deleted watchlist item"});
    } catch (error) {
        console.error("Error deleting watchlist item: ", error);
        res.status(500).json({message: "Internal server error"});
    }
}

export { createWatchlist, getWatchlistItems, updateWatchlistItem, deleteWatchlistItem };
