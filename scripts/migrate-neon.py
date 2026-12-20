"""Copies the Neon Postgres database into the D1 database of one stage (decision 0003).

Run it with the source and target credentials in the environment:

    uv run --with "psycopg[binary]" --with requests python scripts/migrate-neon.py --stage production load
    uv run --with "psycopg[binary]" --with requests python scripts/migrate-neon.py --stage production sync
    uv run --with "psycopg[binary]" --with requests python scripts/migrate-neon.py --stage production verify

- `NEON_DATABASE_URL`: the Neon Postgres connection string, which was `DATABASE_URL` before the cutover.
- `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`: a token with D1 write access.

`load` copies every row into an empty D1 database, parents before children, and refuses a database that already holds
rows. `sync` upserts every row by its `id`, so it can run again right before the cutover to pick up late writes; it does
not delete rows removed from Neon. Both finish with `verify`, which compares row counts and every row value by value.

Values follow the SQLite conventions of the migrated schema: timestamps become UTC ISO 8601 text with milliseconds,
booleans become 0 and 1, `jsonb` becomes JSON text, and UUIDs become lowercase text. Postgres `timestamp` columns have
no time zone; Drizzle wrote them in UTC, so they are read as UTC.

To rehearse without Cloudflare, pass `--sqlite <path>` instead of `--stage` to write to a local SQLite file that
already has the migrations applied, such as a copy of the local D1 database from `just start`.
"""

import argparse
import json
import math
import os
import sqlite3
import sys
import time
import uuid
from datetime import UTC, date, datetime
from decimal import Decimal

import psycopg
import requests

WORKER = "pennywise"
API = "https://api.cloudflare.com/client/v4"

# Parents before children, so foreign keys hold at every step.
TABLES = ["users", "accounts", "sessions", "verifications", "posts", "expenses"]


def resource_name(stage):
    """Matches `names` in alchemy.run.ts."""
    if stage == "production":
        return WORKER
    return (
        WORKER
        + "-"
        + "".join(c if c.isalnum() or c == "-" else "-" for c in stage.lower())
    )


def convert(value):
    """Converts a Postgres value to the D1 representation of the schema."""
    if value is None or isinstance(value, str):
        return value
    if isinstance(value, bool):
        return int(value)
    if isinstance(value, int):
        return value
    if isinstance(value, float):
        if not math.isfinite(value):
            raise ValueError(f"Non-finite number {value} has no SQLite representation")
        return value
    if isinstance(value, Decimal):
        return float(value)
    if isinstance(value, uuid.UUID):
        return str(value).lower()
    if isinstance(value, datetime):
        if value.tzinfo is None:
            value = value.replace(tzinfo=UTC)
        return (
            value.astimezone(UTC)
            .isoformat(timespec="milliseconds")
            .replace("+00:00", "Z")
        )
    if isinstance(value, date):
        return value.isoformat()
    if isinstance(value, (dict, list)):
        return json.dumps(
            value, separators=(",", ":"), ensure_ascii=False, allow_nan=False
        )
    raise TypeError(f"Unsupported value {type(value).__name__}")


class Cloudflare:
    """The stage's D1 database, reached through the Cloudflare REST API."""

    def __init__(self, stage):
        self.account = os.environ["CLOUDFLARE_ACCOUNT_ID"]
        self.session = requests.Session()
        self.session.headers["Authorization"] = (
            f"Bearer {os.environ['CLOUDFLARE_API_TOKEN']}"
        )
        self.name = resource_name(stage)
        databases = self.call("GET", f"/d1/database?name={self.name}")
        matches = [d for d in databases if d["name"] == self.name]
        if len(matches) != 1:
            sys.exit(
                f"D1 database {self.name} not found; deploy the stage first so Alchemy creates and migrates it."
            )
        self.database = matches[0]["uuid"]

    def call(self, method, path, **kwargs):
        for attempt in range(6):
            response = self.session.request(
                method, f"{API}/accounts/{self.account}{path}", timeout=120, **kwargs
            )
            if response.status_code in (429, 500, 502, 503, 504) and attempt < 5:
                time.sleep(2**attempt)
                continue
            body = response.json()
            if not body.get("success", False):
                raise RuntimeError(
                    f"{method} {path.split('?')[0]} failed: {body.get('errors')}"
                )
            return body["result"]
        raise RuntimeError("unreachable")

    def query(self, sql, params=()):
        result = self.call(
            "POST",
            f"/d1/database/{self.database}/query",
            json={"sql": sql, "params": list(params)},
        )
        return result[-1]["results"]


class Local:
    """A local SQLite file with the migrations applied, for rehearsals."""

    def __init__(self, path):
        if not os.path.exists(path):
            sys.exit(f"{path} does not exist; apply the migrations to it first.")
        self.name = path
        self.connection = sqlite3.connect(path)
        self.connection.row_factory = sqlite3.Row
        self.connection.execute("PRAGMA foreign_keys=ON")

    def query(self, sql, params=()):
        with self.connection:
            return [dict(row) for row in self.connection.execute(sql, list(params))]


def columns(neon, table):
    rows = neon.execute(
        "select column_name from information_schema.columns where table_schema='public' and table_name=%s"
        " order by ordinal_position",
        (table,),
    ).fetchall()
    if not rows:
        sys.exit(f"Table {table} not found in Neon.")
    return [r[0] for r in rows]


def rows(neon, table, names):
    with neon.cursor() as cursor:
        cursor.execute(f'select {", ".join(names)} from "{table}" order by id')
        for row in cursor:
            yield [convert(v) for v in row]


def target_columns(target, table):
    return [
        r["name"]
        for r in target.query(f"select name from pragma_table_info('{table}')")
    ]


def copy(neon, target):
    """Upserts every row by `id`, one bound statement per row, under D1's 100-parameter limit."""
    for table in TABLES:
        names = columns(neon, table)
        missing = set(names) - set(target_columns(target, table))
        if missing:
            sys.exit(f"D1 {table} lacks the Neon columns {sorted(missing)}.")
        updates = ", ".join(f"{n}=excluded.{n}" for n in names if n != "id")
        sql = (
            f"INSERT INTO {table} ({', '.join(names)}) VALUES ({', '.join('?' for _ in names)})"
            f" ON CONFLICT(id) DO UPDATE SET {updates}"
        )
        count = 0
        for record in rows(neon, table, names):
            target.query(sql, record)
            count += 1
        print(f"  upserted {count} {table} rows", flush=True)


def load(neon, target):
    existing = {
        t: target.query(f"select count(*) as n from {t}")[0]["n"] for t in TABLES
    }
    if any(existing.values()):
        sys.exit(
            f"D1 {target.name} already holds rows: {existing}. Use `sync` instead."
        )
    copy(neon, target)


def verify(neon, target):
    problems = []
    for table in TABLES:
        source = neon.execute(f'select count(*) from "{table}"').fetchone()[0]
        count = target.query(f"select count(*) as n from {table}")[0]["n"]
        print(f"  {table}: Neon {source}, D1 {count}", flush=True)
        if source != count:
            problems.append(f"{table} has {source} rows in Neon and {count} in D1")
        names = columns(neon, table)
        actual = {
            r["id"]: [r[n] for n in names]
            for r in target.query(f"select {', '.join(names)} from {table}")
        }
        for record in rows(neon, table, names):
            identity = record[names.index("id")]
            if not same(record, actual.get(identity)):
                problems.append(f"{table} row {identity} differs")
    return problems


def parse(text):
    """Reads JSON text, or keeps text such as Markdown that only starts like JSON."""
    try:
        return json.loads(text)
    except ValueError:
        return text


def same(left, right):
    if right is None or len(left) != len(right):
        return False
    for a, b in zip(left, right, strict=True):
        if isinstance(a, float) or isinstance(b, float):
            if a is None or b is None or not math.isclose(a, b, rel_tol=1e-12):
                return False
        elif isinstance(a, str) and a[:1] in "[{" and isinstance(b, str):
            if a != b and parse(a) != parse(b):
                return False
        elif a != b:
            return False
    return True


def main():
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    destination = parser.add_mutually_exclusive_group(required=True)
    destination.add_argument("--stage")
    destination.add_argument("--sqlite")
    parser.add_argument("command", choices=["load", "sync", "verify"])
    args = parser.parse_args()
    target = Local(args.sqlite) if args.sqlite else Cloudflare(args.stage)
    print(f"Target: D1 {target.name}", flush=True)

    with psycopg.connect(os.environ["NEON_DATABASE_URL"]) as neon:
        neon.read_only = True
        # `defaultNow()` wrote `now()` in the server's time zone into columns without one.
        zone = neon.execute("select current_setting('TimeZone')").fetchone()[0]
        if zone not in ("UTC", "GMT", "Etc/UTC", "Etc/GMT"):
            sys.exit(
                f"Neon uses the {zone} time zone; this script reads timestamps as UTC."
            )
        if args.command == "load":
            load(neon, target)
        elif args.command == "sync":
            copy(neon, target)
        problems = verify(neon, target)
    if problems:
        print("Verification failed:", *problems[:50], sep="\n  ")
        sys.exit(1)
    print("Verified: every table and row matches.")


if __name__ == "__main__":
    main()
