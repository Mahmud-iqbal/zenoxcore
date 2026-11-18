-- Add a view counter. Updated with raw SQL so @updatedAt is never touched.
ALTER TABLE "post" ADD COLUMN "views" INTEGER NOT NULL DEFAULT 0;
