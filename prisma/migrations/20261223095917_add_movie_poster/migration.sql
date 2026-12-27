-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');

-- AlterTable
ALTER TABLE "Movie" ADD COLUMN     "poster_height" INTEGER,
ADD COLUMN     "poster_public_id" TEXT,
ADD COLUMN     "poster_width" INTEGER;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "role" "Role" NOT NULL DEFAULT 'USER';
