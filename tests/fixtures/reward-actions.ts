import { mock } from "bun:test";
import { strict as assert } from "node:assert";

import { database } from "../environment";

let currentUser: string | null = "member-1";
mock.module("../../src/lib/auth", () => ({
  requireUserId: async () => {
    if (!currentUser) throw new Error("Unauthorized");
    return currentUser;
  },
}));
const { completeLessonAction } = await import("../../src/app/(platform)/learn/actions");
const { redeemItemAction } = await import("../../src/app/(platform)/shop/actions");

const timestamp = new Date().toISOString();
for (const id of ["member-1", "member-2"])
  database.run("INSERT INTO users (id, name, email, created_at, updated_at) VALUES (?, ?, ?, ?, ?)", [
    id,
    id,
    `${id}@example.com`,
    timestamp,
    timestamp,
  ]);
const points = (id: string) =>
  database.query<{ points: number }, [string]>("SELECT points FROM users WHERE id = ?").get(id)!.points;

// Lessons award the catalog's points only for a fully correct answer set, and only to the signed-in user.
assert.equal(await completeLessonAction("lv1", [2, 2, 0, 1, 1]), 1000);
await assert.rejects(completeLessonAction("lv1", [2, 2, 0, 1, 0]));
assert.equal(points("member-1"), 1000);
assert.equal(points("member-2"), 0);

// Redemption checks and deducts the balance in one conditional update, so it never goes negative.
await assert.rejects(redeemItemAction("$15 Shopping Voucher"), /Insufficient points/);
assert.equal(points("member-1"), 1000);
database.run("UPDATE users SET points = 9500 WHERE id = ?", ["member-1"]);
assert.equal(await redeemItemAction("$15 Shopping Voucher"), 500);
await assert.rejects(redeemItemAction("Unknown reward"));
assert.equal(points("member-1"), 500);

currentUser = null;
await assert.rejects(completeLessonAction("lv1", [2, 2, 0, 1, 1]), /Unauthorized/);
await assert.rejects(redeemItemAction("$15 Shopping Voucher"), /Unauthorized/);
assert.equal(points("member-1"), 500);
console.log("Reward actions enforce authentication, catalog values and atomic balances.");
