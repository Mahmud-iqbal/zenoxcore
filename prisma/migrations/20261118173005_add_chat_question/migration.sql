-- CreateTable
CREATE TABLE "chat_question" (
    "id" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "sources" TEXT[],
    "path" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chat_question_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "chat_question_createdAt_idx" ON "chat_question"("createdAt");
