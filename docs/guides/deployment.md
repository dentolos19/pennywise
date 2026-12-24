# Deployment

[Alchemy](https://alchemy.run) deploys every Cloudflare resource from [`alchemy.run.ts`](../../alchemy.run.ts): the `pennywise-app` Worker on `pennywise.dennise.me`, built by `Website.Vite`, and the D1 database. It builds the app, applies the migrations in `migrations/` to D1, and creates or updates everything in one step. See [0002](../decisions/0002-alchemy-and-infisical.md) and [0006](../decisions/0006-tanstack-start.md).

| Command                           | Action                                                               |
| --------------------------------- | -------------------------------------------------------------------- |
| `just plan`                       | Preview the changes `just deploy` would make, with the same options. |
| `just drift`                      | Report changes made outside Alchemy to the stage's resources.        |
| `just deploy`                     | Deploy the `production` stage with Infisical's `prod` secrets.       |
| `just environment=staging deploy` | Deploy a separate `staging` stage with Infisical's `dev` secrets.    |
| `just environment=<name> destroy` | Delete every resource of a stage. Without `environment`, it refuses. |

## Stages

`environment` selects the stage. An empty environment or `production` deploys the `production` stage; any other name deploys its own stage. `workerName` in `alchemy.run.ts` is the only hard-coded name, and every resource name derives from it. The `production` stage's app Worker is `pennywise-app` and its database `pennywise`. Every other stage appends its name, so the `staging` stage's Worker is `pennywise-app-staging` and its database `pennywise-staging`. The stack adopts nothing, so a name that already exists in Cloudflare fails the deploy instead of taking over a live resource. Only `production` is served on `pennywise.dennise.me`; other stages use their `workers.dev` URL.

Deployed stages keep their state in the `denizen-state` Worker at `state.dennise.me`, which every project shares and the Denizen repository provisions, so CI and every machine with the Cloudflare credentials use the same state. Secrets stored in state are encrypted with `ALCHEMY_PASSWORD`; keep it in a password manager, since losing it loses access to them. The deployment token needs access to Workers Scripts, Workers KV, D1, and the `pennywise.dennise.me` zone's Workers routes.

## Secrets

Application secrets live in the `pennywise` project in [Infisical](https://infisical.com): the `production` stage reads the `prod` environment, and every other stage reads `dev` unless a local `.env` exists. `production` never reads `.env`. The Worker reads `BETTER_AUTH_SECRET`, `OPENROUTER_API_KEY`, and `OPENROUTER_MODEL`, listed in [`.env.template`](../../.env.template). Add any new key to the Worker's `env` in `alchemy.run.ts`, to `.env.template`, and to both Infisical environments.

`BETTER_AUTH_URL`, `OPENROUTER_REFERER`, and `OPENROUTER_TITLE` are not secrets; `alchemy.run.ts` derives them from the stage. The two URLs are `https://pennywise.dennise.me` in `production`, and every other stage takes the URL its Worker is served at, which is the `workers.dev` URL when deployed and the local server under `just start`, so a test stage can sign in without any setup. The title is `Pennywise` in `production`, `Pennywise (Development)` under `just start`, and `Pennywise (Preview)` on any other deployed stage.

Supply `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, and `ALCHEMY_PASSWORD` through the process environment. Locally, connect a machine identity once with `bunx alchemy profile edit --add Infisical`, or export an `INFISICAL_TOKEN`.

## Protection

In `production`, the database and the Worker are protected: a plan that would replace or delete them fails before anything is applied, including `just environment=production destroy`. To replace or delete one on purpose, deploy it without `protect` in `alchemy.run.ts` first. Other stages stay unprotected.

## Rate Limits

| Binding      | Counts                            | Limit                |
| ------------ | --------------------------------- | -------------------- |
| `AUTH_LIMIT` | Sign-in and sign-up, by client IP | 10 requests a minute |
| `CHAT_LIMIT` | `/api/chat`, by signed-in user    | 10 requests a minute |
| `POST_LIMIT` | Post changes, by signed-in user   | 10 requests a minute |

Requests beyond a limit get a `429`. Cloudflare counts per location, so the limits are approximate, and a limiter that fails allows the request. `namespaceId` is shared by every Worker in the account, and Pennywise uses the 1500s.

## Automatic Deployment

A push to `main` runs the [Alchemy Deployment workflow](../../.github/workflows/deploy.yml) after the [Quality Gate](../../.github/workflows/test.yml) passes. It uses the GitHub `Production` environment, sets the deployment credentials from repository secrets, logs into Infisical with its OIDC token through the machine identity in `INFISICAL_IDENTITY_ID`, and runs `just deploy --yes`, since a push to `main` approves the plan printed in the log. A second push waits for the running deployment instead of cancelling it. A manual run deploys the selected branch, but the Infisical identity trusts only `main`, so a manual run from another branch fails before deploying.

## Drift Check

The [Alchemy Drift workflow](../../.github/workflows/drift.yml) runs `just drift` for `production` every Saturday at 00:00 UTC and on demand. It never repairs: the job fails with exit code 2 when someone changed a resource outside Alchemy, and with 3 when an interrupted deploy left one unchecked, so GitHub emails the owner. Review the printed plan, then fix the dashboard edit or run `just deploy`. Do not pass `--yes` or `--repair` to `just drift`, since both repair what they find.

## Data

Migrations run on every deploy, before the new Worker version serves traffic, so keep each migration compatible with the running version. Before a risky migration, export the stage's database from the D1 dashboard, and use D1 Time Travel to restore it to an earlier point when a release corrupts data.
