/*
  Warnings:

  - The values [to_watch,watching,watched] on the enum `WatchListStatus` will be removed. If these variants are still used in the database, this will fail.
  - A unique constraint covering the columns `[userId,movieId]` on the table `Watchlist` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "WatchListStatus_new" AS ENUM ('PLANNED', 'WATCHING', 'WATCHED');
ALTER TABLE "Watchlist" ALTER COLUMN "status" TYPE "WatchListStatus_new" USING ("status"::text::"WatchListStatus_new");
ALTER TYPE "WatchListStatus" RENAME TO "WatchListStatus_old";
ALTER TYPE "WatchListStatus_new" RENAME TO "WatchListStatus";
DROP TYPE "public"."WatchListStatus_old";
COMMIT;

-- AlterTable
ALTER TABLE "Watchlist" ADD COLUMN     "rating" INTEGER,
ALTER COLUMN "status" SET NOT NULL,
ALTER COLUMN "status" SET DEFAULT 'PLANNED',
ALTER COLUMN "status" SET DATA TYPE "WatchListStatus";

-- CreateIndex
CREATE UNIQUE INDEX "Watchlist_userId_movieId_key" ON "Watchlist"("userId", "movieId");
