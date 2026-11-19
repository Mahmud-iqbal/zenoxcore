-- AlterTable
ALTER TABLE "chat_question" ADD COLUMN     "helpful" BOOLEAN,
ADD COLUMN     "unanswered" BOOLEAN DEFAULT false;
