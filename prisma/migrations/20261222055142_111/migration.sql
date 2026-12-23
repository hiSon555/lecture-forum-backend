/*
  Warnings:

  - You are about to drop the column `answerdAt` on the `Inquiry` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `Inquiry` DROP COLUMN `answerdAt`,
    ADD COLUMN `answredAt` DATETIME(3) NULL;
