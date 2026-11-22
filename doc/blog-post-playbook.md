# Blog Post Playbook

How we plan, write and publish articles on ZenoxCore. Follow this for every
post so the blog stays consistent, scannable and useful to both people and
answer engines.

---

## 1. Where posts live

Posts are **not** static files. They live in the `Post` table and are written
in the dashboard at `/dashboard/blog`. The body is Markdown; it is rendered and
sanitized on the server before it reaches visitors.

Useful files:

| File                                                | Purpose                                                |
| --------------------------------------------------- | ------------------------------------------------------ |
| `src/components/pages/dashboard/blog/post-form.tsx` | The editor and live preview                            |
| `src/components/pages/dashboard/blog/schemas.ts`    | Field limits and validation                            |
| `src/components/pages/blog/seo-score.ts`            | The SEO / AEO / GEO score in the sidebar               |
| `src/components/pages/blog/markdown-syntax.ts`      | Supported Markdown blocks (shared by preview and site) |
| `src/server/markdown.ts`                            | Sanitizing rules                                       |
| `src/routes/_public/blog/$slug.tsx`                 | Meta tags and structured data                          |

There is no separate publish date: `createdAt` is the article's date and
`updatedAt` records the last content edit.
`readingMinutes` is calculated automatically at 200 words per minute — don't
type it manually. The excerpt is **not** automatic; write it yourself.

---

## 2. Editorial model: pillars and clusters

We publish two kinds of evergreen articles:

- **Pillar guide** — 3,000+ words, TOFU, covers one broad topic end to end.
  It is the hub: every related cluster post links to it, and it links to every
  cluster post. Mark it `featured` only if it is one of the best two or three
  articles on the site.
- **Cluster post** — 800–1,500 words, targets a narrower question, links up to
  its pillar and across to sibling clusters.
- **News / trend post** — 350–600 words, reactive, same-day or same-week.
  Links to the relevant pillar. Accuracy matters more than length here.

Every post must have exactly one **focus keyword** (the phrase we want to rank
for). Put it in the title or SEO title, the meta description, and the first 100
words of the body.

### Funnel stage

Most articles are **TOFU** (top of funnel): they answer a question, not sell.
A pillar guide may include one soft CTA at the end. Never turn a guide into a
sales page.

---

## 3. Editorial calendar and what to skip

The full plan is the 12-week content calendar TSV (868 rows). One row is one
planned piece, with these columns: `Date`, `Week`, `Day #`, `Slot`, `Type`,
`Cluster`, `Category`, `Title / Topic (H1 seed)`, `Primary Keyword`, `Funnel`,
`Format`, `Target Words`, `Internal Linking`, `Owner`, `Status`, `Live URL`.

### Rows we do not write

- **News / trend slots with placeholder titles and keywords.** A row whose
  title starts with `TREND SLOT:` and whose keyword is
  `trending news keyword (same-day)` is a placeholder, not a brief. Skip it.
  Never invent a news story to fill one. If a real story is supplied later,
  write it then using the news structure in section 5.
- **Core pages that duplicate an existing public page.** The site already has
  `/about`, `/services`, `/work` and `/contact`. Do not publish blog posts
  called "About Zenox Core", "Services Overview", "Portfolio and Case Studies
  Hub" or "Book a Free Consultation" — they would compete with the real pages.
- **Core pages with no equivalent page are fine.** Topics such as "Our Process"
  and "How We Price Projects" can be written as standalone explainer articles,
  at their 800–1,200 word target.

### Current Tier 2 pipeline

| Publish date    | Type      | Pillar / cluster       | Working title                                                    | Focus keyword                 | Stage | Format       | Words | Notes                                |
| --------------- | --------- | ---------------------- | ---------------------------------------------------------------- | ----------------------------- | ----- | ------------ | ----- | ------------------------------------ |
| Sun 15 Nov 2026 | Evergreen | Custom Software & SaaS | Custom Software and SaaS Development: The Complete Guide         | `custom software development` | TOFU  | Pillar guide | 3000+ | PILLAR — link all cluster posts here |
| Mon 16 Nov 2026 | Evergreen | AI Chatbots & Agents   | AI Chatbots and AI Agents for Business: The Complete Guide       | `ai chatbot for business`     | TOFU  | Pillar guide | 3000+ | PILLAR — link all cluster posts here |
| Mon 16 Nov 2026 | Evergreen | Business Automation    | Business Process Automation: The Complete Guide                  | `business process automation` | TOFU  | Pillar guide | 3000+ | PILLAR — link all cluster posts here |

### Category mapping

The editorial cluster names in the calendar are not database categories. Map
them like this when filling the form:

| Editorial cluster                                                | `category` value |
| ---------------------------------------------------------------- | ---------------- |
| Web Development, Custom Software & SaaS, Website Care & Analytics, E-commerce | `development`    |
| AI Chatbots & Agents                                             | `ai`             |
| Business Automation                                              | `automation`     |
| SEO, Paid Advertising, Lead Generation & Email, Content & Social Media | `marketing`      |
| Conversion & Landing Pages, Business Systems & Consulting        | `growth`         |
| Company announcements and process / pricing explainers           | `company_news`   |

Use tags for the narrower topic (e.g. `SaaS`, `AI agents`, `Workflow`).

---

## 4. Required fields and limits

From `schemas.ts`. Values over the limit will not save.

| Field                    | Rule                                          | Notes                                                            |
| ------------------------ | --------------------------------------------- | ---------------------------------------------------------------- |
| Title                    | 2–140 chars                                   | Aim 30–60                                                        |
| Slug                     | 2–160 chars, lowercase words + single hyphens | Match the focus keyword                                          |
| Excerpt                  | ≤ 300 chars                                   | Written by hand; shown on cards and used as description fallback |
| Body                     | required                                      | Markdown                                                         |
| Category                 | one of the enum values                        | See mapping above                                                |
| Tags                     | ≤ 6 items, ≤ 30 chars each                    | Use at least 3 so related posts can be found                     |
| Cover image              | full `https://` URL                           | Uploaded through the dashboard                                   |
| Cover alt                | ≤ 160 chars                                   | Describe the image, don't keyword-stuff                          |
| Author name / role       | name required                                 | Defaults to `ZenoxCore Editorial Staff`                          |
| Author credentials       | ≤ 200 chars                                   | E.g. "9+ years building websites and systems"                    |
| Author sameAs            | ≤ 5 full profile URLs                         | Website, LinkedIn, etc.                                          |
| Meta title               | ≤ 80 chars                                    | Aim 30–60                                                        |
| Meta description         | ≤ 200 chars                                   | Aim 120–160                                                      |
| Canonical URL / OG image | full `https://` URL                           | Optional                                                         |
| Focus keyword            | ≤ 60 chars                                    | One phrase                                                       |
| Short answer             | ≤ 600 chars                                   | Aim 40–80 **words**, not characters                              |
| Key takeaways            | ≤ 8 items, ≤ 200 chars each                   | At least 3                                                       |
| FAQs                     | ≤ 12 pairs                                    | At least 3; every question ends in `?`                           |
| Speakable                | checkbox                                      | Enable for answer-engine markup                                  |
| Reviewed by / date       | name + date                                   | Required for accuracy-sensitive topics                           |
| Sources                  | ≤ 12 pairs                                    | At least 2, from at least 2 different domains                    |

---

## 5. Writing the body

### Structure for a pillar guide

1. **Opening (2 paragraphs)** — what this is, who it is for, what they will get.
   Include the focus keyword in the first 100 words. No "In this blog we will
   discuss…" throat-clearing.
2. **Reality-check callout + stat band** — one honest caveat, then 3–4 real
   numbers. Never invent figures.
3. **`##` sections** — 8–15 of them. Each answers one real question. Use the
   exact questions people ask as headings where possible.
4. **Comparison tables** — use a table whenever the reader is choosing between
   options, comparing cost/effort, or following a timeline.
5. **Numbered steps** — write headings as `### 1. Discovery`,
   `### 2. Sitemap` … They automatically render with number badges.
6. **Callouts** for asides: a tip, a warning, or a "what other guides get wrong"
   section.
7. **FAQ heading is not needed in the body.** Add Q&A pairs in the dedicated
   FAQ field — they render as an accordion and are added to the table of
   contents automatically.
8. **Closing** — a short "what to do next" paragraph, then one soft CTA.

### Structure for a news / trend post

1. One paragraph: what happened, when, and who it affects.
2. `## Why it matters` — 2–3 short paragraphs.
3. `## What to do about it` — a short checklist or numbered steps.
4. One `:::tip` or `:::note` callout.
5. Link to the pillar guide. No FAQ or sources needed unless you cited data.

### Markdown blocks we support

Standard Markdown and GFM tables work. In addition:

```md
:::note Reality check
A short honest caveat. Markdown inside is fine.
:::

:::tip How to compare quotes
A practical tip.
:::

:::warning A site is never "finished"
A caution.
:::
```

`:::note`, `:::tip`, `:::warning` and `:::stats` are the only block types.
A title after the block name is optional. In `:::stats`, each row is
`value | label`.

Do **not** add a `:::stats` block by default. Only use it when an article has
its own verified figures to show; repeating the site-wide numbers in every
post adds noise and goes stale.

### Style rules

- Write for owners and managers making decisions, not for developers reading
  API docs.
- Lead with the answer; explain afterwards.
- Use **bold** for the key phrase at the start of a bullet, then a dash and the
  explanation: `- **Scope.** Number of pages, templates and languages.`
- Short paragraphs (2–4 sentences). Two long paragraphs in a row is a bug.
- Prefer tables and numbered lists over dense prose.
- Be specific and honest: ranges instead of fake precision, "depends on X"
  instead of invented numbers.
- Every external factual claim needs a source in the Sources field.
- Internal links: pillar → all its clusters; each cluster → its pillar and at
  least one sibling. Never link to a post that does not exist yet.

---

## 6. SEO / AEO / GEO score targets

The editor sidebar scores the draft out of 100. **Do not publish below 85.**

| Group        | What it rewards                                                                                                                                               |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SEO (39 pts) | 30–60 char title, 120–160 char meta description, focus keyword in title + description + first 100 words, clean slug, 600+ words, 2+ H2s, cover image with alt |
| AEO (30 pts) | 40–80 word short answer, 3+ takeaways, 3+ FAQs ending in `?`, speakable enabled                                                                               |
| GEO (31 pts) | Author name + role, author credentials or profile links, reviewer + date, 2+ sources from 2+ domains, 3+ tags                                                 |

Pillar guides should hit 600+ words easily; aim for the full word target in the
calendar instead. News posts can skip the FAQ/review fields but still need a
clear focus keyword and a source for any claim.

---

## 7. Publishing workflow

1. Create the draft at `/dashboard/blog/new`.
2. Fill in the editorial brief from section 3: title, slug, category, tags,
   focus keyword.
3. Write the body in Markdown using the structure above.
4. Add the short answer, takeaways, FAQs, sources and review details.
5. Switch to **Preview** and check the rendered callouts, tables and step
   badges.
6. Get the sidebar score to 85+; fix every `bad` check.
7. Save as **Draft**, re-read once, then set **Published**.
8. Visit `/blog/<slug>` and check: breadcrumbs, meta row, tags, TOC, step
   badges, tables, FAQ accordion anchors and related posts.
9. Confirm the post appears in `/blog`, `/sitemap.xml`, `/feed.xml` and
   `/llms.txt` (the last three are generated from published posts).

---

## 8. Pre-publish checklist

- [ ] One focus keyword, used in title, meta description and first 100 words
- [ ] Slug is lowercase, hyphenated and keyword-matched
- [ ] Excerpt written by hand (≤ 300 chars)
- [ ] Cover image uploaded with descriptive alt text
- [ ] 2+ H2 sections, structured with tables / steps / callouts
- [ ] No invented statistics; every external claim has a source
- [ ] Short answer is 40–80 words
- [ ] 3+ key takeaways
- [ ] 3+ FAQs, each ending in `?`
- [ ] Speakable enabled
- [ ] Reviewer name and date set
- [ ] 2+ sources from 2+ different domains
- [ ] 3+ tags
- [ ] Internal links point only to posts that exist
- [ ] Score ≥ 85, no red checks
- [ ] Preview checked on mobile (TOC collapses)
