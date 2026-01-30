/*
  Warnings:

  - Changed the type of `amenities` on the `Hotels` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "Hotels" DROP COLUMN "amenities",
ADD COLUMN     "amenities" JSONB NOT NULL;
