# Migrations

This project uses **Drizzle Kit** to derive SQL from `src/db/schema.ts`.

| Command | Purpose |
| --- | --- |
| `npm run db:generate` | Generate a versioned SQL migration into `./drizzle` |
| `npm run db:push` | Push the current schema straight to the development database |
| `npm run db:studio` | Browse data with Drizzle Studio |

Generated files are written to `drizzle/` (see `drizzle.config.ts`). For local
development and previews, `db:push` is enough; for shared or production
databases use `db:generate` and commit the resulting migrations so schema
changes are reviewable.
