-- Add unsubscribe support. The table is currently empty, so backfilling is a no-op.
ALTER TABLE "subscriber" ADD COLUMN "unsubscribeToken" TEXT;

UPDATE "subscriber"
SET "unsubscribeToken" = gen_random_uuid()::text
WHERE "unsubscribeToken" IS NULL;

ALTER TABLE "subscriber" ALTER COLUMN "unsubscribeToken" SET NOT NULL;

CREATE UNIQUE INDEX "subscriber_unsubscribeToken_key" ON "subscriber"("unsubscribeToken");

ALTER TABLE "subscriber" ADD COLUMN "unsubscribedAt" TIMESTAMP(3);
