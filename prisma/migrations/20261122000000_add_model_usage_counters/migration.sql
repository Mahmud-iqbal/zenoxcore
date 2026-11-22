-- Atomic, day-keyed counters for model quota enforcement. Counting finalized
-- chat_question rows before a paid call was a TOCTOU race: concurrent streams
-- all saw a stale count and each spent quota. A single conditional UPDATE is
-- safe across concurrent requests and multiple app instances.
ALTER TABLE "chat_setting"
  ADD COLUMN "usageDay" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "modelUsed" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "geminiUsed" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "groqUsed" INTEGER NOT NULL DEFAULT 0;

-- The settings row is normally created by the dashboard, but the atomic
-- counter update needs it to exist from the very first request.
INSERT INTO "chat_setting" ("id", "usageDay", "modelUsed", "geminiUsed", "groqUsed", "updatedAt")
VALUES ('singleton', '', 0, 0, 0, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;
