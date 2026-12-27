import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/index.js";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });
const userId = "2d294f12-0825-4ace-9bc6-6c8682ce33af";

// CHANGED: removed the fake "https://example.com/..." posterUrl from every
// movie. Seeded movies start without a poster; an admin uploads real ones
// with PUT /api/movies/:id/poster (stored in Cloudinary).
const movies = [
    {
    title: "The Matrix",
    overview: "A computer hacker learns about the true nature of reality.",
    releaseYear: 1999,
    genres: ["Action", "Sci-Fi"],
    runtime: 136,
    createdBy: userId,
  },
  {
    title: "Inception",
    overview:"A thief who steals corporate secrets through dream-sharing technology.",
    releaseYear: 2010,
    genres: ["Action", "Sci-Fi", "Thriller"],
    runtime: 148,
    createdBy: userId,
  },
  {
    title: "The Dark Knight",
    overview: "Batman faces the Joker in a battle for Gotham's soul.",
    releaseYear: 2008,
    genres: ["Action", "Crime", "Drama"],
    runtime: 152,
    createdBy: userId,
  },
  {
    title: "Pulp Fiction",
    overview: "The lives of two mob hitmen, a boxer, and others intertwine.",
    releaseYear: 1994,
    genres: ["Crime", "Drama"],
    runtime: 154,
    createdBy: userId,
  },
  {
    title: "Interstellar",
    overview: "A team of explorers travel through a wormhole in space.",
    releaseYear: 2014,
    genres: ["Adventure", "Drama", "Sci-Fi"],
    runtime: 169,
    createdBy: userId,
  },
  {
    title: "The Shawshank Redemption",
    overview: "Two imprisoned men bond over a number of years.",
    releaseYear: 1994,
    genres: ["Drama"],
    runtime: 142,
    createdBy: userId,
  },
  {
    title: "Fight Club",
    overview:
      "An insomniac office worker and a devil-may-care soapmaker form an underground fight club.",
    releaseYear: 1999,
    genres: ["Drama"],
    runtime: 139,
    createdBy: userId,
  },
  {
    title: "Forrest Gump",
    overview:
      "The presidencies of Kennedy and Johnson unfold through the perspective of an Alabama man.",
    releaseYear: 1994,
    genres: ["Drama", "Romance"],
    runtime: 142,
    createdBy: userId,
  },
  {
    title: "The Godfather",
    overview:
      "The aging patriarch of an organized crime dynasty transfers control to his son.",
    releaseYear: 1972,
    genres: ["Crime", "Drama"],
    runtime: 175,
    createdBy: userId,
  },
  {
    title: "Goodfellas",
    overview: "The story of Henry Hill and his life in the mob.",
    releaseYear: 1990,
    genres: ["Biography", "Crime", "Drama"],
    runtime: 146,
    createdBy: userId,
  },
]

const main = async () => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true },
    });

    if (!user) {
        throw new Error(`Cannot seed movies: user ${userId} does not exist.`);
    }

    let created = 0;
    let skipped = 0;

    for (const movie of movies){
        // CHANGED: skip movies that are already in the database, so running
        // the seed again doesn't create duplicates. title isn't @unique in the
        // schema, so findFirst (not findUnique) is used.
        const existing = await prisma.movie.findFirst({
            where: { title: movie.title },
            select: { id: true },
        });
        if (existing) {
            console.log(`Skipped (already exists): ${movie.title}`);
            skipped++;
            continue;
        }

        const { releaseYear, ...movieData } = movie;
        await prisma.movie.create({
            data: {
                ...movieData,
                description: movie.overview,
                releaseDate: new Date(Date.UTC(releaseYear, 0, 1)),
            }
        });
        console.log(`Created movie: ${movie.title}`);
        created++;
    };
    console.log(`Seeding finished: ${created} created, ${skipped} skipped.`);
};

main().catch((error) => {
    console.error(error);
    process.exit(1);
}).finally(async () => {
    await prisma.$disconnect();
});