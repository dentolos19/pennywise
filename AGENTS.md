# Agent Instructions

Pennywise is a financial literacy app for teenagers with lessons, a rewards shop, a community feed, an AI assistant, and an expense tracker. It was built for Code Overflow 2024 and runs as a Cloudflare Worker with a D1 database.

## Commands

- `just check`: Lint, format, and type check with Bun. It can rewrite files.
- `just test`: Run every test against an in-memory SQLite database. It needs no services.
- `bun test tests/<topic>.test.ts`: Run one test file.
- `just secure`: Scan for leaked secrets, vulnerable dependencies, unsafe workflows, and risky code. It needs Docker and uv.
- `just drift`: Report changes made outside Alchemy to the production resources. Never repairs.
- `just destroy`: Delete every resource of a stage. Refuses to run without an explicit `environment`.

## Rules

- Keep MUI with Tailwind CSS instead of migrating to shadcn/ui. See [0006](docs/decisions/0006-tanstack-start.md).
- Declare Worker bindings and secrets in [`alchemy.run.ts`](alchemy.run.ts), list each secret in `.env.template`, and add it to the `dev` and `prod` environments of the `pennywise` Infisical project. See [0002](docs/decisions/0002-alchemy-and-infisical.md).
- Define the database schema in [`src/lib/database/schema.ts`](src/lib/database/schema.ts) and generate migrations into `migrations/` with `bun x drizzle-kit generate`. Follow the SQLite conventions in [Local Development](docs/guides/development.md#database). See [0003](docs/decisions/0003-d1-database.md).
- Pushing to `main` deploys production. See [Deployment](docs/guides/deployment.md#automatic-deployment).
- Put server functions in `src/lib/functions/` with the `requireUser` middleware, and check ownership in the statement that changes a record.

## Documentation

- [Product Specifications](PRODUCT.md)
- [Design System](DESIGN.md)
- [Documentation Guidelines](docs/README.md)
- [Local Development](docs/guides/development.md)
- [Deployment](docs/guides/deployment.md)
- [Security Checks](docs/guides/security-checks.md)
