# AGENTS.md

Agent instructions for zenox-core. [CONTRIBUTING.md](CONTRIBUTING.md) is the source of truth for setup and workflow; this file adds non-obvious context and guardrails.

## Hard rules

- Never work directly on `main` (protected). Create a branch first, e.g. `feat/add-login`.
- Never hand-edit generated/managed files:
  - `src/routeTree.gen.ts` — add/rename route files, then run `bun run generate-routes`.
  - `src/components/ui/*` — add via `bunx shadcn add <component>`.
- Use Bun only. `bun.lock` is the real lockfile; the root `package-lock.json` is an empty stray artifact — don't run npm/yarn.
- Don't add/remove dependencies or weaken validation/error handling without explicit approval.

## Commands

- Dev: `bun install`, then `bun --bun run dev` (port 3000).
- Before finishing: `bun --bun run check` (Biome writes) and `bun --bun run typecheck`. CI runs `bunx biome check .` and `bun run typecheck` on `main` PRs/pushes; it does not build or test.
- No test suite exists; don't invent test commands.
- Build: `bun --bun run build` → `.output/` (Nitro); serve with `node .output/server/index.mjs`. Build locally when touching `vite.config.ts` or route wiring — CI won't catch it.
- The README is generic TanStack starter boilerplate (including its `dist/` and `npm run build` deploy steps); trust `CONTRIBUTING.md` and this file.

## Architecture

- `src/routes/*` are thin `createFileRoute` wrappers. Page UI lives in `src/components/pages/<area>/`, shared layout in `src/components/layout/`, copy/content in `src/data/*`. Put content changes in `src/data/*`, not routes.
- `src/routes/__root.tsx` is the HTML shell and mounts Header/Footer/Toaster for every page (there is no `index.html`); don't add them per route.
- `/services/$slug` is generated from `categories` in `src/data/services.ts`. Add a service by adding a category there (the slug becomes the URL); there is no per-service route file. Update nav/footer links if it should appear there.
- `src/routes/blog.tsx` is still an inline placeholder page; other page routes delegate to `src/components/pages/`.
- Navigation links live in `src/components/layout/nav.ts`; footer contact/social details in `src/components/layout/footer/content.ts`.

## Conventions

- Biome is authoritative: tabs, single quotes. It checks `src/` (except `routeTree.gen.ts`, `components/ui/`, `styles.css`), `vite.config.ts`, and `.vscode/`. Run `bun --bun run check`; don't hand-format.
- Tailwind v4, CSS-first in `src/styles.css`; there is no `tailwind.config.js`. Single dark theme only — `.dark` is never applied, so `dark:` utilities are intentionally inert; don't add a theme toggle. Use v4 utilities (e.g. `bg-linear-to-br`, not `bg-gradient-to-br`).
- shadcn here uses the Base UI (`@base-ui/react`) "base-vega" style and Tabler icons (`@tabler/icons-react`); don't replace them with Radix/lucide.
- `cn` comes from the `cn` package: `import { cn } from 'cn'` (`@/lib/utils` re-exports it). Don't add clsx/tailwind-merge.
- Server logic uses TanStack Start `createServerFn`. `submitContact` in `src/lib/contact.ts` validates with Zod but only returns `{ ok: true }`; the home newsletter has a TODO — no email/CRM delivery exists.
- `src/data/home.ts`, `about.ts`, `work.ts`, `legal.ts`, `brand.ts`, and social links in `footer/content.ts` contain explicitly marked placeholder/TODO content. Don't treat it as real or rewrite it unless the task is about that content. `services.ts` is the real service catalog.

## Scope and safety

- Make the smallest coherent change; don't refactor unrelated code or add speculative features/config.
- Ask before adding/upgrading dependencies, changing build/lint/deploy config, deleting/overwriting code you didn't create, or any destructive git operation.
