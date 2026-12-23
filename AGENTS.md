# Agent Instructions

Pennywise is a financial literacy app for teenagers with lessons, a rewards shop, a community feed, an AI assistant, and an expense tracker. It was built for Code Overflow 2024 and runs as a Cloudflare Worker with a D1 database.

## Commands

- `just setup`: Install packages and generate the route tree.
- `just install`: Do the same from the frozen lockfile.
- `just start`: Run the app with a local D1 database through `alchemy dev` on port 3000.
- `just check`: Lint, format, and type check with Bun.
- `just test`: Run the Bun tests in `tests/` against in-memory SQLite.
- `just secure`: Scan for leaked secrets, vulnerable dependencies, unsafe workflows, and risky code. See [Security Checks](docs/guides/security-checks.md).
- `just plan`: Preview what `just deploy` would create, adopt, or change.
- `just drift`: Report changes made outside Alchemy to the production resources. Never repairs.
- `just deploy`: Create or update every resource, apply migrations, and deploy with Alchemy, using secrets from Infisical. Set `environment=<name>` to deploy another stage.
- `just destroy`: Delete every resource of a stage. Refuses to run without an explicit `environment`.

## Stack

TanStack Start on Cloudflare Workers with D1, deployed with Alchemy and Infisical, with React 19, MUI with Tailwind CSS, Drizzle ORM, Better Auth, the AI SDK with OpenRouter, and Bun.

## Rules

- Keep MUI with Tailwind CSS instead of migrating to shadcn/ui. See [0006](docs/decisions/0006-tanstack-start.md).
- Declare Worker bindings and secrets in [`alchemy.run.ts`](alchemy.run.ts), list each secret in `.env.template`, and add it to the `dev` and `prod` environments of the `pennywise` Infisical project. See [0002](docs/decisions/0002-alchemy-and-infisical.md).
- Define the database schema in [`src/lib/database/schema.ts`](src/lib/database/schema.ts) and generate migrations into `migrations/` with `bun x drizzle-kit generate`. Follow the SQLite conventions in [Local Development](docs/guides/development.md#database). See [0003](docs/decisions/0003-d1-database.md).
- Put server functions in `src/lib/functions/` with the `requireUser` middleware, and check ownership in the statement that changes a record.

## Documentation

- [Product Specifications](PRODUCT.md)
- [Design System](DESIGN.md)
- [Documentation Guidelines](docs/README.md)
- [Local Development](docs/guides/development.md)
- [Deployment](docs/guides/deployment.md)
- [Security Checks](docs/guides/security-checks.md)
