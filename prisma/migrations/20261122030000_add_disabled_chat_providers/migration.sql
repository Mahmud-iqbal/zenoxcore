-- Let admins switch individual model providers off without disabling all
-- model answers. Empty means every configured provider is enabled.
ALTER TABLE "chat_setting"
  ADD COLUMN "disabledProviders" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
