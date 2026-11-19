# Site Finder Bot ("Ask ZenoxCore")

A floating **"Ask ZenoxCore"** shortcut on the public website. It helps visitors
find the right page — services, case studies, articles or FAQs — using only
this site's own content, and records each question for review in the dashboard.

**No API key is required.** Out of the box it searches the local content index
and returns matching pages with links. An AI model can be enabled later as an
optional upgrade, but the bot works fully without one.

This replaced the earlier floating WhatsApp button. There is no WhatsApp
shortcut in the UI any more.

---

## 1. Files

| File                                                   | Purpose                                                 |
| ------------------------------------------------------ | ------------------------------------------------------- |
| `src/components/layout/ai-chat-widget.tsx`             | Floating launcher and chat panel                        |
| `src/lib/chat.ts`                                      | Host allowlist shared by widget and API                 |
| `src/routes/api/chat.ts`                               | `POST /api/chat` — validation, origin check, rate limit |
| `src/server/chat.ts`                                   | Retrieval, local answers, optional model, logging       |
| `src/server/chat-knowledge.ts`                         | Serialises every static data module into chunks         |
| `src/routes/dashboard/chat-questions.tsx`              | Dashboard table of visitor questions                    |
| `prisma/migrations/20261118173005_add_chat_question/`  | Creates the `chat_question` table                       |

Modified: `src/routes/_public/route.tsx`, `src/components/layout/dashboard/nav-data.ts`,
`prisma/schema.prisma`, `.env.example`, `package.json` / `bun.lock` (declares `zod`),
and the generated `src/routeTree.gen.ts`.

---

## 2. Configuration

Only one variable is needed:

```bash
VITE_CHAT_HOST=www.zenoxcore.com
```

**No API key, no external service, no per-question cost.** To get free-form
natural-language answers later, add these server-only variables (never prefix
the key with `VITE_`):

```bash
AI_API_KEY=your_key_here
AI_MODEL=gpt-4.1-mini
AI_BASE_URL=https://api.openai.com/v1
```

Any OpenAI-compatible endpoint works. Without a key, local search is the
default. On deploy, run `bun --bun run db:deploy` first.

---

## 3. How it works

- **Knowledge:** `renderLlmsFullTxt()` supplies services, work, FAQs and all
  published articles. `src/server/chat-knowledge.ts` adds every module in
  `src/data/` (home, about, services, work, FAQ, contact, stats, terms, privacy).
  Publishing a post or editing a data file updates the bot automatically.
- **Retrieval:** BM25 keyword ranking selects the 6 most relevant chunks. The
  index is built once and cached for one hour. Article sub-headings stay inside
  their article chunk.
- **Default answer:** `localFind()` returns a short intro plus up to five
  matching pages as clickable **headlines** (`{ url, label }`). Nothing leaves
  the server.
- **Optional model answer:** with a key, chunks become a grounded prompt; only
  URLs on the site's own host are rendered.
- **Freshness:** publishing, editing or deleting a post in the dashboard calls
  `invalidateChatIndex()` (`src/server/chat-index.ts`), so the new article is
  findable immediately instead of waiting for the one-hour cache. Articles
  published in the last 7 days get a small ranking lift and a **New** badge in
  the finder results.
- **Limits:** messages 1–500 chars, 6 turns of history, 8 questions per IP per
  10 minutes, non-allowlisted origins get `403`.

The widget uses `/logo.png` on a white badge and mounts in the public layout
only. It supports suggested prompts, Esc to close, focus management,
mobile-safe placement and reduced motion.

---

## 4. Dashboard: Chat questions

At `/dashboard/chat-questions` (Inbox → Chat questions) the last 200 questions
are shown with answer preview, source links, source page and time. Only
`question`, `answer`, `sources`, `path` and `createdAt` are stored — no IPs,
names or emails.

---

## 5. Verification

```bash
bun --bunx tsc --noEmit
bun --bunx biome check src/lib/chat.ts src/server/chat.ts \
  src/server/chat-knowledge.ts src/routes/api/chat.ts \
  src/routes/dashboard/chat-questions.tsx \
  src/components/layout/ai-chat-widget.tsx
bun --bun run build
bun --bunx prisma migrate status
curl -X POST http://localhost:3000/api/chat \
  -H 'content-type: application/json' \
  -H 'origin: http://localhost:3000' \
  -d '{"message":"Find articles about AI","path":"/blog"}'
```

If the page ever renders blank text with no animations, clear the dev caches
(`.nitro`, `.tanstack`, `node_modules/.vite`) and restart `bun --bun run dev` —
a stale Nitro dev worker or a Prisma import in the client bundle breaks
hydration and leaves `[data-reveal]` elements invisible.

---

## 6. Rollback

```bash
git restore .env.example package.json bun.lock prisma/schema.prisma \
  src/components/layout/dashboard/nav-data.ts src/routeTree.gen.ts \
  src/routes/_public/route.tsx
rm -rf src/components/layout/ai-chat-widget.tsx src/lib/chat.ts \
  src/routes/api/chat.ts src/routes/dashboard/chat-questions.tsx \
  src/server/chat.ts src/server/chat-knowledge.ts \
  prisma/migrations/20261118173005_add_chat_question
```

The `chat_question` table is harmless if left in place.

---

## 7. Known limits / upgrades

- Keyword retrieval; embeddings + pgvector would handle vague questions better.
- Answers are not streamed.
- Index cache and rate-limit buckets are in memory and per process — move them
  to a shared store for multi-instance deployments.
- Consider a CAPTCHA if visitor questions are abused.
