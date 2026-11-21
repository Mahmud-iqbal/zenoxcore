-- AlterTable
ALTER TABLE "chat_setting" ADD COLUMN     "geminiDailyLimit" INTEGER NOT NULL DEFAULT 15,
ADD COLUMN     "groqDailyLimit" INTEGER NOT NULL DEFAULT 15;
