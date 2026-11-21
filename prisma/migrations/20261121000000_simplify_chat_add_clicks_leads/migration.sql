-- AlterTable
ALTER TABLE "chat_question" ADD COLUMN "leadKind" TEXT;

-- AlterTable
ALTER TABLE "chat_intent" DROP COLUMN IF EXISTS "answerBn";

-- CreateTable
CREATE TABLE "chat_click" (
    "id" TEXT NOT NULL,
    "questionId" TEXT,
    "url" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chat_click_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "chat_click_createdAt_idx" ON "chat_click"("createdAt");
