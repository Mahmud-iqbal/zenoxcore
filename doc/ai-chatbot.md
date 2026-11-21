# Site Finder Bot ("Ask ZenoxCore")

A floating **"Ask ZenoxCore"** shortcut on the public website. It helps visitors
find the right page — services, case studies, articles or FAQs — using only
this site's own content, and records each question for review in the dashboard.

**No API key is required.** The bot searches a local content index and returns
matching pages with links. Optionally, a free Google AI Studio key enables
natural-language answers for questions local search cannot answer well — with
answer caching, a confidence gate and automatic fallback so the free quota is
rarely spent and never blocks a visitor. It uses TanStack Start server
functions plus a small SSE route for model answers, like the rest of the app.

This replaced the earlier floating WhatsApp button. There is no WhatsApp
shortcut in the UI any more.

---

## 1. Files

| File                                                  | Purpose                                                       |
| ----------------------------------------------------- | ------------------------------------------------------------- |
| `src/components/layout/ai-chat-widget.tsx`            | Floating launcher and chat panel                              |
| `src/lib/chat.ts`                                     | Host allowlist shared by widget and server function           |
| `src/server/chat.ts`                                  | `answerQuestion`, `getChatQuestions`, index cache and logging |
| `src/server/chat-search.ts`                           | Pure chunking, weighted BM25 ranking, result labels          |
| `src/server/chat-intents.ts`                          | Curated answers for the most common whole-question matches   |
| `src/server/chat-knowledge.ts`                        | Serialises every static data module into chunks               |
| `src/server/chat-index.ts`                            | In-memory invalidation token for the search index             |
| `src/tests/chat-search.test.ts`                       | Eval fixtures for ranking, labels and curated answers         |
| `src/routes/dashboard/chat-questions.tsx`             | Dashboard table of visitor questions                          |
| `prisma/migrations/20261118173005_add_chat_question/` | Creates the `chat_question` table                             |
| `prisma/migrations/20261119094031_add_chat_question_feedback/`     | Adds the `helpful` / `unanswered` columns      |

Modified: `src/routes/_public/route.tsx`, `src/components/layout/dashboard/nav-data.ts`,
`prisma/schema.prisma`, `.env.example` and the generated `src/routeTree.gen.ts`.

There is deliberately **no `src/routes/api/chat.ts`**. The widget calls the
`answerQuestion` server function directly with `await answerQuestion({ data })`,
the same pattern used by `submitEnquiry` and `subscribe` elsewhere in the app.

---

## 2. Configuration

Only one variable is needed:

```bash
VITE_CHAT_HOST=www.zenoxcore.com
```

**Optional model providers:** when local search is weak, the bot asks a model
for a natural-language answer. Several OpenAI-compatible providers can be
configured at once, and are tried in order when one fails or runs out of quota:

```bash
# Google AI Studio — https://aistudio.google.com/apikey
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-3.5-flash-lite

# Groq — https://console.groq.com/keys
GROQ_API_KEY=gsk_...
GROQ_MODEL=openai/gpt-oss-120b

# Optional: change failover order (default gemini,groq,openai)
AI_PROVIDER_ORDER=gemini,groq
```

Generic `AI_1_*` / `AI_2_*` / `AI_3_*` slots support other providers (OpenRouter,
Together, etc.); see `.env.example`. `AI_API_KEY` / `AI_MODEL` remain aliases for
the Gemini key/model.

Free keys have tight daily quotas, so the bot calls a model only when none of
the question's meaningful terms appear in the best local result's title, caches
answers for 24 hours (shared across providers), and falls back to the next
provider — then to local search — on quota or network errors. The answering
provider is stored as `model:gemini` / `model:groq` and shown in the dashboard.

Each provider also has its **own daily limit** (Groq and Gemini, default 15
each, plus a total cap). When the primary provider reaches its limit, the next
provider answers automatically instead of dropping to local search. Edit these
in **Dashboard → Chat settings**. Tested: setting Groq's limit to 0 makes Gemini
answer while Groq is still configured and healthy.

The host used for source URLs comes from `site.url` in `src/lib/site.ts` — the
`SITE_URL` environment variable is not read by the app. Keep `site.url` and
`VITE_CHAT_HOST` in sync when deploying to a new domain.

On deploy, run `bun --bun run db:deploy` first.

---

## 3. How it works

- **Knowledge:** `renderLlmsFullTxt()` supplies services, work, FAQs and all
  published articles. `src/server/chat-knowledge.ts` adds every module in
  `src/data/` (home, about, services, work, FAQ, contact, stats, terms, privacy).
  Publishing a post or editing a data file updates the bot automatically.
- **Retrieval:** BM25 keyword ranking selects the 6 most relevant chunks. Title
  and section terms count three times body terms, question words are ignored,
  results are deduplicated per page, and the freshness lift is small enough not
  to outrank a strong title match. The index is cached for five minutes; the
  in-process invalidation token makes publishes visible immediately on the
  serving instance. Article sub-headings stay inside their article chunk.
- **Answer:** `findIntent()` answers a handful of exact common questions (services,
  pricing, contact, about, FAQ, work, articles, careers, legal) with hand-written
  copy and known-good links. Everything else gets `localFind()`: a short intro
  plus up to five matching pages as clickable, type-labelled links
  (`{ url, label }`). Nothing leaves the server.
- **Language:** English only. The Unicode-aware tokenizer keeps accented text
  intact, but there is no language detection or translation layer. English is the default.
- **Suggestions:** the four chips come from `getChatSuggestions()` (the newest
  published post titles), with static fallbacks if there are no posts.
- **Optional model (`src/server/chat-model.ts`):** with a Gemini key, weak local
  matches are sent to an OpenAI-compatible Gemini endpoint with the matched
  chunks as grounding context. Answers are cached for 24 hours; any error
  returns `null` and the local answer is used instead. Only same-site URLs are
  turned into links.
- **Citations:** model answers use `[1]`, `[2]` markers that the widget turns
  into links to the matching Source pages. If a model omits them, one is added
  automatically.
- **Follow-ups:** local and model answers include two related questions as tap
  chips under the reply, generated from chunks not yet shown.
- **Feedback:** every answer carries the logged question id so visitors can tap
  👍/👎 through `setChatQuestionFeedback()`. Results with no good match are
  flagged `unanswered` and shown as a count in the dashboard. Each row also
  shows its source badge: `Curated`, `Gemini`, `Groq`, `Cached` or local.
- **Answer quality:** retrieval pulls 15 candidates, then `selectForAnswer()`
  re-ranks by title/section relevance and freshness before feeding only the 4
  best chunks to the model. English synonyms expand vague wording (cost→pricing,
  work→portfolio/case study). Requests use `max_tokens: 640` and
  `response_format: json_object`, keep the last 6 turns as conversation history,
  and cap model answers at 3 inline citations / source links.
- **Streaming / failover:** model answers arrive through `POST /api/chat-stream`
  as SSE `delta` frames followed by a `done` event carrying final sources,
  follow-ups and the provider label. `openProviderStream()` tries each
  configured provider; a failure before the first token silently switches to
  the next one. If all providers fail the widget shows the local fallback. If
  logging fails, the answer still completes.
- **Click tracking:** opening a suggested page (headline or `[n]` citation)
  records a `ChatClick` via `trackChatClick`; only same-site URLs are stored.
- **Lead intent:** questions about price, projects, careers or contact are
  classified and get a soft `/contact` CTA inside the answer. The dashboard
  shows a `leadKind` badge on those rows.
- **Dashboard controls:** `/dashboard/chat-settings` shows a 7-day questions /
  page-clicks chart, most-opened pages, content gaps, today's model calls,
  cache hits, lead count and helpful votes. Admins can disable model answers,
  set a daily model budget, and edit curated answers without a deploy. Settings
  and overrides are cached for a minute (`src/server/chat-admin.ts`).
- **Freshness:** publishing, editing or deleting a post in the dashboard calls
  `invalidateChatIndex()` (`src/server/chat-index.ts`), so the new article is
  findable immediately instead of waiting for the five-minute cache. Articles
  published in the last 7 days get a small ranking lift and a **New** badge in
  the finder results.
- **Call path:** the widget sends `{ message, path }` to `answerQuestion`. The
  server function validates the input, checks `origin`/`referer` against the
  host allowlist, applies the rate limit, searches the index and logs the
  question. Streamed answers continue at the raw `POST /api/chat-stream` route,
  which re-checks the admin settings and daily budget and verifies a token
  issued by `answerQuestion` before spending quota. Feedback and suggestions use
  their own server functions in the same module. Conversation history is neither
  sent nor stored.
- **Limits:** messages 1–500 chars, 8 questions per IP per 10 minutes,
  non-allowlisted origins are rejected.

The widget uses `/logo.png` on a white badge and mounts in the public layout
only. It supports suggested prompts, Esc to close, focus management,
mobile-safe placement and reduced motion.

---

## 4. Dashboard: Chat questions

At `/dashboard/chat-questions` (Inbox → Chat questions) the last 200 questions
are shown with answer preview, source links, source page and time. You can
search the text and switch to **Content gaps** to see only questions that
matched no page; those rows get a "No match" badge and an `Answer this visitor`
mailto link. Only `question`, `answer`, `sources`, `path`, `unanswered` and
`createdAt` are stored — no IPs, names or emails.

---

## 5. Verification

```bash
bun --bunx tsc --noEmit
bun --bun run test
bun --bun run check
bun --bun run build
bun --bunx prisma migrate status
```

Then open the site and use the **Ask ZenoxCore** launcher. There is no HTTP
endpoint to curl: `answerQuestion` is a server function and is the only entry
point.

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
  src/routes/dashboard/chat-questions.tsx src/server/chat.ts \
  src/server/chat-knowledge.ts src/server/chat-index.ts \
  prisma/migrations/20261118173005_add_chat_question
```

The `chat_question` table is harmless if left in place.

---

## 7. Known limits / upgrades

- Keyword retrieval; embeddings + pgvector would handle vague questions better.
- Model answers are streamed as SSE; only completed streams count against the
  daily budget. If a stream fails, the local answer is shown instead.
- Index cache and rate-limit buckets are in memory and per process. The five
  minute TTL bounds stale content on other instances; use a shared store if you
  need exact rate limits across instances.
- Consider a CAPTCHA if visitor questions are abused.
