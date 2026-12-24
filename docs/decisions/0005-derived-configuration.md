# 0005. Derive the OpenRouter Attribution

- Status: Accepted
- Date: 2026-12-21

## Context

`OPENROUTER_REFERER` and `OPENROUTER_TITLE` were Infisical secrets, though both are public values that follow from the deployment: the URL the app is served at and its name. The user asked on December 21, 2026 to keep only real secrets in each app's Infisical project.

## Decision

[`alchemy.run.ts`](../../alchemy.run.ts) binds both keys as plain Worker variables, so the chat route reads the same names.

- **Referer**: Shares the value of `BETTER_AUTH_URL` from [0004](0004-audit-hardening.md): `https://pennywise.dennise.me` in production and `Cloudflare.Worker.URL` in every other stage.
- **Title**: `Pennywise` in production, `Pennywise (Development)` under `alchemy dev`, and `Pennywise (Preview)` on any other deployed stage.

## Consequences

- Neither key is in `.env.template`, and a local `.env` no longer needs them.
- After the next deploy, the `OPENROUTER_REFERER` and `OPENROUTER_TITLE` secrets are unused in the `prod` and `dev` Infisical environments and can be deleted, along with `BETTER_AUTH_URL`.

### References

- [Deployment](../guides/deployment.md#credentials).
