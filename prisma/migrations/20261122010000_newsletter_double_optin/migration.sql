-- Double opt-in: a subscriber is not on the list until they follow the
-- activation link sent to their address.
ALTER TABLE "subscriber"
  ADD COLUMN "verificationToken" TEXT,
  ADD COLUMN "verifiedAt" TIMESTAMP(3);

CREATE UNIQUE INDEX "subscriber_verificationToken_key" ON "subscriber"("verificationToken");

-- Rows that already exist have been through the old single-step flow (they
-- received the welcome email with an unsubscribe link), so treat them as
-- verified. Unsubscribed rows keep their original unsubscribe date.
UPDATE "subscriber"
SET "verifiedAt" = COALESCE("unsubscribedAt", CURRENT_TIMESTAMP)
WHERE "verifiedAt" IS NULL;
