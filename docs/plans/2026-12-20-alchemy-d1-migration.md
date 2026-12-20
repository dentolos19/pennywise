# Alchemy and D1 Migration

Pennywise has moved from the `cf` CLI and Neon Postgres to the stack of Space Tekong and Denizen: Alchemy deploys every Cloudflare resource, Infisical holds application secrets, and the data lives in D1. Vinext and MUI stay. See decisions [0002](../decisions/0002-alchemy-and-infisical.md) and [0003](../decisions/0003-d1-database.md). The code is ready, but production still runs the Neon-backed release, and these changes are not pushed. Delete this plan after the cutover.

## Done

- `alchemy.run.ts` with `Website.Vinext` and D1, the Justfile recipes, and the Alchemy Deployment, Quality Gate, and Security Checks workflows.
- The Drizzle schema on SQLite with one regenerated baseline migration, Better Auth on the `sqlite` provider, and tests on in-memory SQLite. `compose.yml` and Docker are gone.
- `just start` boots the app against a local D1 database; sign-up and sessions work.
- The `pennywise` Infisical project with `dev`, `staging`, and `prod` environments. `dev` holds the six app keys from the local `.env`, and `prod` the same keys from `.env.production`; `DATABASE_URL` was left out. `staging` is empty, since every stage except production reads `dev`. The shared GitHub identity is a Viewer.
- The `ALCHEMY_PASSWORD`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, and `INFISICAL_IDENTITY_ID` repository secrets, matching Tekong.
- On December 20, 2026, `just plan` bootstrapped the `pennywise-state` store and showed three resources to create: the `App` Worker, its `AppIsrCache` KV namespace, and the `Database` D1 database. The plan does not look up the existing `pennywise` Worker; the stack's adopt policy should take it over on deploy, with its custom domain, instead of failing.
- [`scripts/migrate-neon.py`](../../scripts/migrate-neon.py), rehearsed against a local Postgres 17 seeded with the old schema and sample rows, writing to a local SQLite file. It has not run against Neon or D1.

## Before the Cutover

1. **Check Secrets**: Confirm that `BETTER_AUTH_SECRET` and `OPENROUTER_API_KEY` in Infisical `prod` match the GitHub `Production` environment secrets that the live Worker uses. They were loaded from `.env.production`, which cannot be compared with GitHub's write-only secrets. A different `BETTER_AUTH_SECRET` signs every user out.
2. **Rotate the Development Secret**: `.env` and `.env.production` share one `BETTER_AUTH_SECRET`. Give `dev` its own value in Infisical so a leaked development secret cannot forge production sessions.
3. **Check the Token**: The Cloudflare token in the repository secrets needs Workers Scripts, Workers KV, D1, and the `pennywise.dennise.me` zone's Workers routes. `just plan` only read state, so a deploy is the first real test.
4. **Rehearse on Staging**: Set `BETTER_AUTH_URL` to the stage's `workers.dev` URL in the secrets the stage reads, the local `.env` when it exists and Infisical `dev` otherwise. Run `just environment=staging deploy`, then `scripts/migrate-neon.py --stage staging load` against a Neon branch, and sign in with a migrated account. Destroy the stage afterward with `just environment=staging destroy`.
5. **Plan Again**: Run `just plan` just before the cutover.

## Cutover

Run these in order, with approval, during a quiet period. `NEON_DATABASE_URL` is the old `DATABASE_URL` from `.env.production`.

1. Create and migrate only the production database, leaving the live Worker on Neon:

   ```sh
   just deploy --include Database
   ```

2. Copy the data, which verifies every row when it finishes:

   ```sh
   uv run --with "psycopg[binary]" --with requests python scripts/migrate-neon.py --stage production load
   ```

3. Push these commits to `main`. The Alchemy Deployment workflow adopts the `pennywise` Worker and its custom domain and deploys the D1 release.
4. Run the script with `sync` to copy writes made to Neon between `load` and the deploy, then check sign-in, lessons, the shop, posts, and the tracker on `pennywise.dennise.me`.
5. Remove the `BETTER_AUTH_SECRET`, `DATABASE_URL`, and `OPENROUTER_API_KEY` secrets and the `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`, and `OPENROUTER_*` variables from the GitHub `Production` environment, and delete `DATABASE_URL` from the local `.env` and `.env.production`.
6. Retire the Neon project after a week without rollback.

## Rollback

Until Neon is retired, redeploy the last Neon-backed commit, `831906b`, with the `cf` CLI from its checkout, and restore the GitHub `Production` environment values if they were removed. Writes made to D1 after the cutover are not copied back.
