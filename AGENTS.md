# Agent Instructions

Pennywise is a financial literacy app for teenagers with lessons, a rewards shop, a community feed, an AI assistant, and an expense tracker. It was built for Code Overflow 2024 and runs as a Cloudflare Worker with a D1 database.

## Commands

- `just check`: Lints, formats, and type checks. It can rewrite files.
- `just test`: Runs every test. It needs no services.
- `bun test tests/<topic>.test.ts`: Runs one test file.
- `just secure`: Runs the [security checks](docs/guides/security-checks.md). It needs Docker and uv.

## Rules

- Pushing to `main` deploys production.
- Keep MUI with Tailwind CSS instead of migrating to shadcn/ui. See [0006](docs/decisions/0006-tanstack-start.md).
- Follow the SQLite conventions in [Local Development](docs/guides/development.md#database) when changing the database.
- Put server functions behind the `requireUser` middleware, and check ownership in the statement that changes a record.
- Rate limiter `namespaceId`s are shared by every Worker in the Cloudflare account. Pennywise uses the 1500s.

## Documentation

- [Product Specifications](PRODUCT.md)
- [Design System](DESIGN.md)
- [Documentation Guidelines](docs/README.md)
- [Local Development](docs/guides/development.md)
- [Deployment](docs/guides/deployment.md)
- [Security Checks](docs/guides/security-checks.md)
