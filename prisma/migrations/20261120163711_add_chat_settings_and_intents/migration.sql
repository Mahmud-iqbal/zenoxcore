-- CreateTable
CREATE TABLE "chat_intent" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "triggers" TEXT[],
    "answer" TEXT NOT NULL,
    "answerBn" TEXT NOT NULL,
    "sources" TEXT[],
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chat_intent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chat_setting" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "geminiEnabled" BOOLEAN NOT NULL DEFAULT true,
    "dailyModelLimit" INTEGER NOT NULL DEFAULT 20,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chat_setting_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "chat_intent_name_key" ON "chat_intent"("name");
