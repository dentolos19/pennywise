# Local Development

This guide covers what goes beyond the [README Setup](../../README.md#setup): the local stage, the database, and checks. Product behavior is in [`PRODUCT.md`](../../PRODUCT.md).

## Local Stage

- `just start` runs `alchemy dev` from [`alchemy.run.ts`](../../alchemy.run.ts). The Worker and D1 run on this machine, and the stage's state stays in `.alchemy/`. Nothing is created in Cloudflare.
- The local stage is named after the user, such as `dev_dennise`. It reads Infisical's `dev` environment, or `.env` when one exists.
- Delete `.alchemy/` to start again with an empty database.

## Routes

Pages and API routes are files in `src/routes/`, and folders in parentheses do not add to the URL. The Vite plugin writes `src/routeTree.gen.ts` when a route changes; `bun x tsr generate` does it without a server.

## Database

- Define tables in [`src/lib/database/schema.ts`](../../src/lib/database/schema.ts), then run `bun x drizzle-kit generate --name <change>` to write a SQL migration to `migrations/`. Alchemy applies pending migrations on the next `just start` or `just deploy`. Never edit a migration that has been deployed.
- D1 is SQLite. UUIDs are lowercase text, timestamps are UTC ISO 8601 text with milliseconds, booleans are `0` and `1`, and JSON is stored as text. The schema's `timestamp` column type converts timestamps to and from `Date`, and its `now` default writes the current time in the same format.
- D1 has no interactive transactions or row locks. Make each change one statement where possible, such as the conditional `UPDATE ... RETURNING` that redeems points, and send related statements as one `batch`, which D1 applies atomically.
- [`getDatabase`](../../src/lib/database/index.ts) returns a Drizzle client for `env.DATABASE`. Add a relation to the schema only when a relational query needs it.
- Server functions in `src/lib/functions/` resolve the user with the `requireUser` middleware, and the statements in `src/lib/` check ownership.

## Bindings and Secrets

Bindings and secrets are declared on the Worker's `env` in `alchemy.run.ts` and read with `import { env } from "cloudflare:workers"`. [`src/worker-env.ts`](../../src/worker-env.ts) types `env` from the stack, so there is no generated types file.

## Checks

- `just check` runs lint fixes, formatting, and type checks with Bun. It can rewrite files.
- `just test` runs the suites in `tests/*.test.ts`. They use an in-memory SQLite database with every migration applied, from [`tests/helpers/sqlite.ts`](../../tests/helpers/sqlite.ts), in place of D1, so they need no services.
- `just secure` runs the [security checks](security-checks.md).
- The [Quality Gate](../../.github/workflows/test.yml) runs `just check` and `just test` on pull requests and before every deployment.
