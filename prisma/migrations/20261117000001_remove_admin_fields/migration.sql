-- Remove fields that only existed for the admin plugin.
ALTER TABLE "session" DROP COLUMN "impersonatedBy";

ALTER TABLE "user"
  DROP COLUMN "role",
  DROP COLUMN "banned",
  DROP COLUMN "banReason",
  DROP COLUMN "banExpires";
