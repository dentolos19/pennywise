import { Database, type SQLQueryBindings } from "bun:sqlite";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const migrations = join(import.meta.dirname, "..", "..", "migrations");

/** An in-memory SQLite database with every migration applied and foreign keys enforced, as D1 does. */
function sqlite() {
  const database = new Database(":memory:");
  database.run("PRAGMA foreign_keys=ON");
  for (const name of readdirSync(migrations).sort()) {
    const file = join(migrations, name, "migration.sql");
    if (existsSync(file)) database.exec(readFileSync(file, "utf8"));
  }
  return database;
}

/** A D1 binding backed by SQLite. Statements run one at a time, and a batch runs atomically in one transaction. */
export function d1() {
  const database = sqlite();
  // D1 reports the rows a statement changed, so a SELECT reports none.
  const total = () => database.query<{ count: number }, []>("SELECT total_changes() AS count").get()!.count;
  function prepare(sql: string, values: SQLQueryBindings[] = []) {
    const statement = {
      bind: (...input: SQLQueryBindings[]) => prepare(sql, input),
      execute() {
        const before = total();
        const results = database.query(sql).all(...values);
        return { results, success: true, meta: { changes: total() - before } };
      },
      run: async () => statement.execute(),
      all: async () => statement.execute(),
      raw: async () => database.query(sql).values(...values),
      first: async (column?: string) => {
        const row = database.query<Record<string, unknown>, SQLQueryBindings[]>(sql).get(...values);
        return row && column ? row[column] : (row ?? null);
      },
    };
    return statement;
  }
  const binding = {
    prepare,
    batch: async (statements: ReturnType<typeof prepare>[]) =>
      database.transaction(() => statements.map((statement) => statement.execute()))(),
  };
  return { binding: binding as unknown as D1Database, database };
}
