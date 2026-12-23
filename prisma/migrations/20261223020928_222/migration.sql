/*
  Warnings:

  - You are about to drop the column `answredAt` on the `Inquiry` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `Inquiry` DROP COLUMN `answredAt`,
    ADD COLUMN `answeredAt` DATETIME(3) NULL;
