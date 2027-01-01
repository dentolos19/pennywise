# Local Development

`just start` runs the Worker and D1 on this machine and creates nothing in Cloudflare. It reads secrets from Infisical's `dev` environment. A local `.env` overrides the values it lists. Delete `.alchemy/` to start again with an empty database.

`src/routeTree.gen.ts` is written by the running server. `bun x tsr generate` writes it without one.

## Secrets

Connect Alchemy to Infisical once.

```sh
bunx alchemy profile edit --add Infisical
```

To try another value, set only that one in `.env`. Without Infisical access, copy [`.env.template`](../../.env.template) to `.env` and fill in your own keys, or ask the owner for them. Production never reads `.env`.

## Database

- After changing [`schema.ts`](../../src/lib/database/schema.ts), run `bun x drizzle-kit generate --name <change>`. The migration applies on the next `just start` or deployment. Never edit one that has been deployed.
- D1 is SQLite. Store UUIDs as lowercase text, timestamps as UTC ISO 8601 text with milliseconds, booleans as `0` and `1`, and JSON as text. Use the schema's `timestamp` type and `now` default for timestamps.
- D1 has no interactive transactions or row locks. Prefer one statement, such as the conditional `UPDATE ... RETURNING` that redeems points, or send related statements as one `batch`, which applies as a whole.
- Tests run against an in-memory SQLite database with every migration applied.
