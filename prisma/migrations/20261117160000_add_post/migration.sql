-- CreateEnum
CREATE TYPE "PostStatus" AS ENUM ('draft', 'published');
CREATE TYPE "PostCategory" AS ENUM ('design', 'development', 'ai', 'automation', 'marketing', 'growth', 'company_news');

-- CreateTable
CREATE TABLE "post" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT,
    "body" TEXT NOT NULL DEFAULT '',
    "coverImage" TEXT,
    "coverImageAlt" TEXT,
    "category" "PostCategory" NOT NULL DEFAULT 'design',
    "tags" TEXT[],
    "status" "PostStatus" NOT NULL DEFAULT 'draft',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "authorName" TEXT NOT NULL DEFAULT 'ZenoxCore',
    "authorRole" TEXT,
    "authorCredentials" TEXT,
    "authorSameAs" TEXT[],
    "readingMinutes" INTEGER NOT NULL DEFAULT 1,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "metaTitle" TEXT,
    "metaDescription" TEXT,
    "canonicalUrl" TEXT,
    "ogImage" TEXT,
    "focusKeyword" TEXT,
    "shortAnswer" TEXT,
    "keyTakeaways" TEXT[],
    "faqs" JSONB,
    "speakable" BOOLEAN NOT NULL DEFAULT false,
    "reviewedBy" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "sources" JSONB,

    CONSTRAINT "post_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "post_slug_key" ON "post"("slug");
CREATE INDEX "post_status_publishedAt_idx" ON "post"("status", "publishedAt");
CREATE INDEX "post_category_idx" ON "post"("category");
