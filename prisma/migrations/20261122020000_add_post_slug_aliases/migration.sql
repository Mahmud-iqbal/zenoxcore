-- Keep old article URLs alive after a published post is renamed.
CREATE TABLE "post_slug_alias" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "postId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "post_slug_alias_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "post_slug_alias_slug_key" ON "post_slug_alias"("slug");
CREATE INDEX "post_slug_alias_postId_idx" ON "post_slug_alias"("postId");

ALTER TABLE "post_slug_alias" ADD CONSTRAINT "post_slug_alias_postId_fkey"
  FOREIGN KEY ("postId") REFERENCES "post"("id") ON DELETE CASCADE ON UPDATE CASCADE;
