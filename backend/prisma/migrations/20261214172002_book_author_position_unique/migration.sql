/*
  Warnings:

  - A unique constraint covering the columns `[bookId,position]` on the table `BookAuthor` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "BookAuthor_bookId_position_key" ON "BookAuthor"("bookId", "position");
