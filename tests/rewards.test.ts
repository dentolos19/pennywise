import { expect, test } from "bun:test";

import { database } from "./environment";

const { completeLesson, itemCost, lessonReward, redeemItem } = await import("../src/lib/rewards");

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
  expect(await completeLesson("learner", "lv1", [2, 2, 0, 1, 1])).toBe(1000);
  await expect(completeLesson("learner", "lv1", [2, 2, 0, 1, 0])).rejects.toThrow();
  expect(points("learner")).toBe(1000);
  expect(points("bystander")).toBe(0);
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
