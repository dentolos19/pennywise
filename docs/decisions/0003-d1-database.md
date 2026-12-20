# 0003. Store Data in D1

- Status: Accepted
- Date: 2026-12-20
- Supersedes: Neon Postgres and the local Postgres and Neon HTTP proxy containers in `compose.yml`.

## Context

Accounts, posts, and expenses lived in Neon Postgres, reached from the Worker with the Neon serverless driver and a `DATABASE_URL` secret. Local development and tests needed Docker for Postgres and a Neon HTTP proxy. Space Tekong and Denizen keep their data in D1, declared in Alchemy. The user chose on December 20, 2026 to move Pennywise to D1 as well.

D1 is SQLite: it has no interactive transactions, row locks, `jsonb`, native booleans, or timestamp types.

## Decision

- **Database**: D1, bound to the Worker as `DATABASE`, with the same table and column names. Drizzle uses its v1 release candidate, whose migration layout Alchemy applies, and migrations restart from one SQLite baseline in `migrations/`.
- **Values**: Timestamps are UTC ISO 8601 text with milliseconds, read and written as `Date` objects through a custom column type. UUIDs are lowercase text, booleans are `0` and `1`, and expense tags are JSON text.
- **Auth**: Better Auth's Drizzle adapter runs with the `sqlite` provider and without transactions.
- **Atomicity**: Each write is one statement. Point awards and redemptions stay single conditional `UPDATE ... RETURNING` statements, so they need no transaction. Related writes that must succeed together go in one D1 batch.
- **Storage**: No object storage moves to R2. Posts keep external media URLs, and the app stores no files.

### Alternatives Considered

- **Keep Neon.** It needs no rewrite, but keeps a credential and a provider outside Alchemy, and Docker for local work.
- **Integer timestamps in milliseconds.** Better Auth supports them, but ISO text matches the other apps and stays readable in the D1 console.

## Consequences

- Tests run against in-memory SQLite with the migrations applied, and `just start` uses a local D1 database, so neither needs Docker.
- The production data must be copied from Neon with [`scripts/migrate-neon.py`](../../scripts/migrate-neon.py) during the cutover in the [migration plan](../plans/2026-12-20-alchemy-d1-migration.md).

### References

- [Local Development](../guides/development.md#database).
