# 0004. Harden the Deployment

- Status: Superseded in part by [0006](0006-tanstack-start.md), which replaces Vinext
- Date: 2026-12-21

## Context

An audit of the Alchemy setup on December 20, 2026 found that a second push cancelled a running deployment, production data had no guard against replacement or deletion, nothing detected dashboard edits, `/api/chat` spent OpenRouter credits without a per-user limit, and `BETTER_AUTH_URL` was a hand-set secret, so a test stage could not sign in until someone set it.

## Decision

- **Deployments**: The workflow queues a second push instead of cancelling the running one.
- **Protection**: In production only, `RemovalPolicy.protect` guards the D1 database and the Worker, which also covers `VINEXT_KV_CACHE`. Test stages stay destroyable.
- **Drift**: A weekly workflow runs `alchemy drift --stage production` without `--repair` or `--yes`, so it only reports.
- **Chat Limit**: A `CHAT_LIMIT` Rate Limit binding allows each signed-in user 10 requests a minute on `/api/chat` and answers `429` beyond that.
- **Auth URL**: `BETTER_AUTH_URL` is no longer a secret. Production sets it to `https://pennywise.dennise.me` in code, so it can never resolve to `workers.dev`, and every other stage uses `Cloudflare.Worker.URL`.
- **Page Caching**: Unchanged. The landing page is the only public page with identical content for every visitor, but it is a client component, whether Vinext honors a static or revalidate setting on it cannot be proven without deploying, and the audit forbids deploying. Every other page and API depends on the session.

### Alternatives Considered

- **Use `Cloudflare.Worker.URL` in production too.** It should resolve to the custom domain, but a literal makes `workers.dev` impossible.
- **Rate limit through Better Auth.** It covers its own endpoints, not the chat route.

## Consequences

- Replacing or deleting a production database or Worker needs a deployment without `protect` first.
- Cloudflare counts rate limits per location, so a user can briefly exceed 10 requests a minute.
- The `BETTER_AUTH_URL` secret is unused in the `prod` and `dev` Infisical environments and can be removed.

### References

- [Deployment](../guides/deployment.md).
- [Alchemy Drift Workflow](../../.github/workflows/drift.yml).
