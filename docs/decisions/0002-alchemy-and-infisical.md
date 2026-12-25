# 0002. Deploy With Alchemy and Infisical

- Status: Superseded in part by [0006](0006-tanstack-start.md), which replaces Vinext
- Date: 2026-12-20
- Supersedes: The `cf` CLI and its pinned `@cloudflare/vite-plugin` beta in [0001](0001-vinext-and-mui.md). Vinext and MUI stay.

## Context

Pennywise deployed with the `cf` CLI from `cloudflare.config.ts`, uploaded every key in a dotenv file as a Worker secret, and applied Postgres migrations with Drizzle Kit before each upload. GitHub Actions rebuilt that file from the `Production` environment's secrets and variables. Space Tekong and Denizen, the user's other Cloudflare apps, deploy with Alchemy and read their secrets from Infisical. The user asked on December 20, 2026 to align Pennywise with them while keeping Vinext and MUI.

## Decision

[`alchemy.run.ts`](../../alchemy.run.ts) declares every resource: the Worker on `pennywise.dennise.me`, built by Alchemy's `Website.Vinext` resource from [`src/server.ts`](../../src/server.ts), and the D1 database with its migrations. `Website.Vinext` injects its own Cloudflare Vite plugin, so `vite.config.ts` registers only `vinext()`, and it adds the `VINEXT_KV_CACHE` namespace for Vinext's data cache. `just plan`, `just deploy`, and `just destroy` run Alchemy for a stage chosen by `environment`. The app deploys as a new Worker, `pennywise-app` in production and `pennywise-app-<stage>` elsewhere, and the stack adopts nothing; other stages use `workers.dev`.

Application secrets live in the `pennywise` Infisical project, `prod` for production and `dev` for every other stage. Stages other than production read a local `.env` instead when one exists. Deployed state lives in the `pennywise-state` Worker, encrypted with `ALCHEMY_PASSWORD`; `alchemy dev` keeps its state on the machine.

The workflow keeps the GitHub `Production` environment and its push trigger on `main`, deploys only after the Quality Gate passes, and logs into Infisical with GitHub's OIDC token through the shared `github-actions` identity, which trusts only `main`.

The cutover never changed the `pennywise` Worker deployed before Alchemy. `pennywise-app` was deployed from a workstation on `workers.dev` only and checked against the production D1 database, then the `pennywise.dennise.me` custom domain was moved to it in one call to the Workers domains API with `override_existing_origin`.

The client no longer reads `NEXT_PUBLIC_APP_URL` at build time. The auth client uses the page's origin, which is the app's own origin in every stage.

### Alternatives Considered

- **Adopt the existing `pennywise` Worker.** Alchemy uploads a placeholder that answers every request with a 503 until the real upload finishes, as Space Tekong found, and renaming an adopted Worker later replaces and deletes it.
- **Detach the domain, then deploy.** The site is down until the new Worker attaches it.
- **Keep the `cf` CLI.** It works, but Pennywise would be the only app on it, and D1 would need separate provisioning.
- **Use `Website.Vite` with the official Cloudflare plugin.** `Website.Vinext` already wires Vinext's RSC and SSR environments and its cache, so a hand-built Vite setup would only repeat it.

## Consequences

- One file describes the infrastructure, and a stage is one command away for testing.
- Manual workflow runs deploy only `main`, because the Infisical identity trusts no other branch.
- Losing `ALCHEMY_PASSWORD` loses access to the secrets stored in state.
- The old `pennywise` Worker was deleted once the domain served `pennywise-app`, and Neon was retired the same day, so there is no rollback to the Neon-backed release.
- The `BETTER_AUTH_SECRET`, `DATABASE_URL`, and `OPENROUTER_API_KEY` secrets and the variables in the GitHub `Production` environment became unused at the cutover and were removed.
- On December 25, 2026, the production Worker was renamed in place from `pennywise-app` to `pennywise`, because the app's main resources share its plain name. Cloudflare kept the Worker's ID, domains, and data. Mentions of `pennywise-app` in earlier text use the old name.

### References

- [Deployment](../guides/deployment.md).
- [Alchemy Deployment Workflow](../../.github/workflows/deploy.yml).
