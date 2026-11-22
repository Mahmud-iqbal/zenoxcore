-- Dates come from createdAt (the article date) and updatedAt (last edit).
-- The old publishedAt column held scheduled calendar dates and is not used.
DROP INDEX IF EXISTS "post_status_publishedAt_idx";

ALTER TABLE "post" DROP COLUMN "publishedAt";

CREATE INDEX "post_status_createdAt_idx" ON "post"("status", "createdAt");
