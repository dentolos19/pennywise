# Alchemy and D1 Migration

Pennywise has moved from the `cf` CLI and Neon Postgres to the stack of Space Tekong and Denizen: Alchemy deploys every Cloudflare resource, Infisical holds application secrets, and the data lives in D1. Vinext and MUI stay. See decisions [0002](../decisions/0002-alchemy-and-infisical.md) and [0003](../decisions/0003-d1-database.md). Production switched on December 20, 2026. What remains is the cleanup, after which this plan and the migration script are deleted.

## Done

- `alchemy.run.ts` with `Website.Vinext` and D1, the Justfile recipes, and the Alchemy Deployment, Quality Gate, and Security Checks workflows.
- The Drizzle schema on SQLite with one regenerated baseline migration, Better Auth on the `sqlite` provider, and tests on in-memory SQLite. `compose.yml` and Docker are gone.
- The `pennywise` Infisical project with `dev`, `staging`, and `prod` environments. `dev` holds the six app keys from the local `.env`, and `prod` the same keys from `.env.production`; `DATABASE_URL` was left out. The shared GitHub identity is a Viewer.
- The `ALCHEMY_PASSWORD`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, and `INFISICAL_IDENTITY_ID` repository secrets, and the `pennywise-state` Alchemy state store in Cloudflare.
- [`scripts/migrate-neon.py`](../../scripts/migrate-neon.py), which copied every Neon row into the production D1 database, which Alchemy created ahead of the app with `--include Database`, and verified every row value by value.

## Cutover

On December 20, 2026:

1. The `pennywise-app` Worker deployed from a workstation on `workers.dev` only, and its pages matched the old release against the copied data.
2. `sync` copied the last Neon writes, and the `pennywise.dennise.me` custom domain moved from `pennywise` to `pennywise-app` at 12:02 SGT with no failed requests. `verify` then confirmed that Neon took no writes after the sync.
3. The old `pennywise` Worker had no cron schedule, so nothing else needed to stop.

Never run `sync` again: it overwrites D1 rows with their Neon values, so it would undo writes made since the cutover.

## Rollback

While the old `pennywise` Worker exists, move the domain back with `PUT /accounts/{account}/workers/domains` (`hostname: "pennywise.dennise.me"`, `service: "pennywise"`, `override_existing_origin: true`). Once it is deleted, redeploy the last Neon-backed commit, `831906b`, with the `cf` CLI from its checkout, and restore the GitHub `Production` environment values if they were removed. Either way, writes made to D1 after the cutover are not copied back to Neon.

## Cleanup

1. Delete the old `pennywise` Worker.
2. After a week without rollback, remove the `BETTER_AUTH_SECRET`, `DATABASE_URL`, and `OPENROUTER_API_KEY` secrets and the `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`, and `OPENROUTER_*` variables from the GitHub `Production` environment, and delete `DATABASE_URL` from the local `.env` and `.env.production`.
3. Give Infisical `dev` its own `BETTER_AUTH_SECRET`, since `.env` and `.env.production` share one value.
4. Retire the Neon project, delete `scripts/migrate-neon.py`, and delete this plan.
