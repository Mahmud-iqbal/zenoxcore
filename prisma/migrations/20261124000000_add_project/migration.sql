-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('draft', 'published');

-- CreateTable
CREATE TABLE "project" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "client" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "year" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "result" TEXT NOT NULL,
    "liveUrl" TEXT,
    "image" TEXT NOT NULL,
    "imageAlt" TEXT,
    "gallery" TEXT[],
    "services" TEXT[],
    "challenge" TEXT NOT NULL,
    "approach" TEXT NOT NULL,
    "outcome" TEXT NOT NULL,
    "metrics" JSONB,
    "testimonial" JSONB,
    "deliverables" TEXT[],
    "technologies" TEXT[],
    "timeline" JSONB,
    "homeDescription" TEXT,
    "status" "ProjectStatus" NOT NULL DEFAULT 'draft',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "project_slug_key" ON "project"("slug");
CREATE INDEX "project_status_sortOrder_idx" ON "project"("status", "sortOrder");
