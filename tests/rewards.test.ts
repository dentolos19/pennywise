import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { database } from "./environment";

const { awardDate, completeLesson, getPassedLessons, itemCost, lessonReward, redeemItem } =
  await import("../src/lib/rewards");

function createUser(id: string, points = 0) {
  const now = new Date().toISOString();
  database.run("INSERT INTO users (id, name, email, points, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)", [
    id,
    id,
    `${id}@example.com`,
    points,
    now,
    now,
  ]);
}

const points = (id: string) =>
  database.query<{ points: number }, [string]>("SELECT points FROM users WHERE id = ?").get(id)!.points;

test("lesson awards use the catalog and require every correct answer", () => {
  expect(lessonReward("lv1", [2, 2, 0, 1, 1])).toBe(1000);
  expect(() => lessonReward("lv1", [2, 2, 0, 1, 0])).toThrow();
  expect(() => lessonReward("lv1", [2, 2, 0, 1])).toThrow();
  expect(() => lessonReward("lv1", [2, 2, 0, 1, "1"])).toThrow();
  expect(() => lessonReward("missing", [2, 2, 0, 1, 1])).toThrow();
});

test("redemption costs come from the catalog", () => {
  expect(itemCost("$15 Shopping Voucher")).toBe(9000);
  expect(() => itemCost("Unknown reward")).toThrow();
});

test("a completed lesson adds points only to the user who completed it", async () => {
  createUser("learner");
  createUser("bystander");
  expect(await completeLesson("learner", "lv1", [2, 2, 0, 1, 1])).toEqual({ earned: 1000 });
  await expect(completeLesson("learner", "lv1", [2, 2, 0, 1, 0])).rejects.toThrow();
  expect(points("learner")).toBe(1000);
  expect(points("bystander")).toBe(0);
});

test("a lesson awards its points once a day, however often it is submitted", async () => {
  createUser("repeater");
  const answers = [2, 2, 0, 1, 1];
  const submit = (day: string) => completeLesson("repeater", "lv1", answers, day);
  const results = await Promise.all([submit("2026-12-23"), submit("2026-12-23"), submit("2026-12-23")]);
  expect(results.map((result) => result.earned).sort()).toEqual([0, 0, 1000]);
  expect(points("repeater")).toBe(1000);

  expect(await getPassedLessons("repeater", "2026-12-23")).toEqual([{ id: "lv1", earnedToday: true }]);
  expect(await getPassedLessons("repeater", "2026-12-24")).toEqual([{ id: "lv1", earnedToday: false }]);
  expect(await submit("2026-12-24")).toEqual({ earned: 1000 });
  expect(points("repeater")).toBe(2000);
  expect(await getPassedLessons("bystander")).toEqual([]);
});

test("a new day starts at midnight in Singapore", () => {
  expect(awardDate(Date.parse("2026-12-23T15:59:59Z"))).toBe("2026-12-23");
  expect(awardDate(Date.parse("2026-12-23T16:00:00Z"))).toBe("2026-12-24");
});

test("a redemption deducts the cost once and never leaves a negative balance", async () => {
  createUser("shopper", 9500);
  const results = await Promise.allSettled([
    redeemItem("shopper", "$15 Shopping Voucher"),
    redeemItem("shopper", "$15 Shopping Voucher"),
  ]);
  expect(results.map((result) => result.status).sort()).toEqual(["fulfilled", "rejected"]);
  await expect(redeemItem("shopper", "Unknown reward")).rejects.toThrow();
  expect(points("shopper")).toBe(500);
});

test("the lesson_awards migration preserves existing rows and cascades user deletions", () => {
  const migrations = join(import.meta.dirname, "..", "migrations");
  const db = new Database(":memory:");
  db.run("PRAGMA foreign_keys=ON");
  db.exec(readFileSync(join(migrations, "20261220024206_initial_schema", "migration.sql"), "utf8"));
  const now = new Date().toISOString();
  db.run("INSERT INTO users (id, name, email, points, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)", [
    "existing",
    "Existing",
    "existing@example.com",
    3500,
    now,
    now,
  ]);
  db.exec(readFileSync(join(migrations, "20261223104442_lesson_awards", "migration.sql"), "utf8"));
  expect(db.query<{ points: number }, []>("SELECT points FROM users WHERE id = 'existing'").get()?.points).toBe(3500);
  db.run("INSERT INTO awards (user_id, lesson_id, awarded_on, points) VALUES (?, ?, ?, ?)", [
    "existing",
    "lv1",
    "2026-12-23",
    1000,
  ]);
  db.run("DELETE FROM users WHERE id = 'existing'");
  expect(db.query<{ count: number }, []>("SELECT COUNT(*) AS count FROM awards").get()?.count).toBe(0);
});
