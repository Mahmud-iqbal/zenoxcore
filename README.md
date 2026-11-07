# ZenoxCore

ZenoxCore is a TanStack Start website with database-backed Services, Work,
Blog, contact enquiries, and newsletter subscriptions, plus an admin
dashboard. Leads remain a separate, manually managed workflow. Legal pages
remain static.

## Local development

Use [Bun](https://bun.sh/) and PostgreSQL 15 or newer.

```bash
bun install
cp .env.example .env
```

Set the values in `.env` before starting the application:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `BETTER_AUTH_URL` | App origin, such as `http://localhost:3000` |
| `BETTER_AUTH_SECRET` | Secret used to sign authentication sessions |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in credentials |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Blog image uploads |

Generate a signing secret with `openssl rand -base64 32`. Configure the
credentials for the integrations you intend to use. Never commit `.env` or
production credentials.

Before the first run, initialize the schema in the database selected by
`DATABASE_URL`:

```bash
bun --bun run db:init
```

This command creates tables and changes the selected database. Confirm that
`DATABASE_URL` points to a disposable development database before running it;
do not point it at production as a setup shortcut. An empty service table is
seeded from the source catalog on its first read.

Then start the dev server:

```bash
bun --bun run dev
```

Open <http://localhost:3000>.

## Scripts

| Command | Purpose |
| --- | --- |
| `bun --bun run dev` | Start the development server on port 3000 |
| `bun --bun run check` | Format and lint the project with Biome |
| `bun --bun run typecheck` | Run TypeScript checks |
| `bun run generate-routes` | Regenerate the TanStack file-route tree |
| `bun --bun run contract:emit` | Emit Prisma contract changes and snapshots |
| `bun --bun run db:init` | Initialize database tables from the Prisma contract |
| `bun --bun run build` | Create the production Nitro build |

There is no automated test suite currently. For a database-backed manual
verification process, see [the smoke-test checklist](./docs/SMOKE-TEST.md).
The phased project audit is in
[docs/PROJECT-AUDIT-ROADMAP.md](./docs/PROJECT-AUDIT-ROADMAP.md).
Contributing and branch workflow are documented in
[CONTRIBUTING.md](./CONTRIBUTING.md).

## Production build

Build and run the Nitro server with Node.js:

```bash
bun --bun run build
node .output/server/index.mjs
```

Deploy the generated `.output/` directory and configure the required runtime
environment variables on the host. Use a PostgreSQL database whose schema has
been initialized and reviewed for the application version being deployed. The
repository does not prescribe a hosting provider or automatically apply
database changes during build or startup.

When the public domain changes, update the canonical site identity in
`src/data/site.ts` before building. Canonicals, structured data, sitemap,
robots, and `llms.txt` URLs use that configured origin.
