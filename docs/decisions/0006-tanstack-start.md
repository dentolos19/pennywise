# 0006. Migrate to TanStack Start

- Status: Accepted
- Date: 2026-12-23
- Supersedes: [0001](0001-vinext-and-mui.md), except MUI, and the `Website.Vinext` resource in [0002](0002-alchemy-and-infisical.md) and [0004](0004-audit-hardening.md).

## Context

Pennywise ran its Next.js App Router code on Vinext. It was the only one of the user's apps on that stack: Facilix, NYP Tech, and the others use TanStack Start on Vite, and share their configuration. The app renders almost everything in the browser after the session loads, so it used few App Router features, while Vinext brought React Server Components packages, a KV namespace for a cache nothing used, and its own Alchemy resource. The user approved the migration in December 2026.

## Decision

Run the app on TanStack Start with the same configuration as Facilix, and keep MUI with Tailwind CSS.

- **Routes**: Pages, layouts, and API routes are files in `src/routes/`. Every URL, status code, and API response stays the same. [`src/server.ts`](../../src/server.ts) keeps two answers the router does not give by itself: a permanent redirect for trailing slashes, and `405` for a page requested with a method other than `GET` or `HEAD`.
- **Server Functions**: Server actions became server functions in `src/lib/functions/`. Each uses the `requireUser` middleware, which rejects signed-out requests, passes on the user's ID, and hides database errors from the browser. [`src/start.ts`](../../src/start.ts) rejects cross-site calls.
- **Accounts**: Better Auth keeps its path, cookie names, and secret, so existing sessions stay valid.
- **Styles**: [`src/components/app-provider.tsx`](../../src/components/app-provider.tsx) puts MUI's styles in a `mui` cascade layer with its own Emotion cache, which `@mui/material-nextjs` did before. Roboto comes from `@fontsource-variable/roboto` instead of `next/font`.
- **Deployment**: `Website.Vite` replaces `Website.Vinext` under the same `App` logical ID, so Alchemy updates the `pennywise-app` Worker in place.

### Removing the Cache Namespace

`Website.Vinext` created the `AppIsrCache` KV namespace, and production protected it. Alchemy refuses a plan that removes a protected resource, so removal takes two deployments:

1. `alchemy.run.ts` still declares `AppIsrCache`, without protection. This deployment unbinds the namespace from the Worker and lifts its protection.
2. Delete that line. The next deployment deletes the namespace, which holds only cached responses.

### Alternatives Considered

- **Stay on Vinext.** It works, but every shared change needs a second version for this app.
- **Replace MUI with shadcn/ui as well.** That would redesign every page, and the migration had to keep the look.

## Consequences

- The app shares its Vite, TypeScript, and Alchemy setup with the user's other apps.
- A page left open during the first deployment calls server actions that no longer exist, so it shows an error until it is reloaded.
- `src/routeTree.gen.ts` is generated and ignored. `just setup` and `just install` write it, so type checks work before the first build.

### References

- [Local Development](../guides/development.md).
- [Deployment](../guides/deployment.md).
