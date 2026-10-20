# AGENTS.md

Instructions for AI coding agents working in this repository.

**Read [CONTRIBUTING.md](CONTRIBUTING.md) first.** It is the source of truth for setup, scripts, code style, and workflow. This file adds agent-specific guardrails.

## Hard rules

- **Never commit, push, or make changes directly on `main`.** Create a feature branch first (e.g. `feat/add-login`) and work there. If you are already on `main`, branch off before the first edit.
- **Never hand-edit generated or managed files:**
  - `src/routeTree.gen.ts` — regenerate with `bun run generate-routes`
  - `src/components/ui/*` — managed by shadcn; add components with `bunx shadcn add <component>`
- **Do not add, remove, or change dependencies** unless the user explicitly asks.
- **Do not create files or delete existing code** outside the scope of the current task.
- **Do not weaken security, validation, or error handling** to make a task pass.

## Before declaring a task done

Run both and fix any failures:

```bash
bun --bun run check
bun --bun run typecheck
```

Never report success while lint or type errors remain.

## Style and structure

- Biome is authoritative — run `bun --bun run check` instead of hand-formatting. Tabs, single quotes.
- Prefer **editing existing files** over creating new ones. Do not create near-duplicate helpers or components.
- Follow existing patterns in the surrounding code. Match naming, file organization, and conventions already in use.
- Routes are file-based in `src/routes/`. Add a file, then run `bun run generate-routes`.
- Server-side logic goes through TanStack Start's `createServerFn`.

## Scope discipline

- Make the smallest change that fully solves the problem.
- Do not refactor unrelated code, rename things for taste, or "clean up" code you were not asked to touch.
- Do not add speculative features, config options, or extension points.
- If a change requires touching many files for a coherent reason (e.g. a shared type change), do it — but do not spread changes beyond what the task requires.

## When to ask instead of acting

Ask the user before:

- Adding or upgrading a dependency
- Changing build, lint, or deployment configuration
- Deleting or overwriting code you did not create
- Any hard-to-reverse or destructive operation
