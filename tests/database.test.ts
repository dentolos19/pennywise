import { expect, test } from "bun:test";

import { database } from "./environment";

const { getAuth } = await import("../src/lib/auth");
const { createExpense, getExpenses, updateExpense } = await import("../src/lib/expenses");
const { createPost, getPostsWithUsers } = await import("../src/lib/posts");

const ISO_MILLISECONDS = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

async function signUp(name: string) {
  const { user } = await getAuth().api.signUpEmail({
    body: { name, email: `${name.toLowerCase()}@example.com`, password: "correct-horse-battery" },
  });
  return user;
}

test("sign up stores Better Auth rows with ISO 8601 timestamps and integer booleans", async () => {
  const user = await signUp("Ada");
  expect(user.points).toBe(0);
  expect(user.createdAt).toBeInstanceOf(Date);
  const row = database.query<Record<string, unknown>, [string]>("SELECT * FROM users WHERE id = ?").get(user.id)!;
  expect(row.email_verified).toBe(0);
  expect(row.created_at).toMatch(ISO_MILLISECONDS);
  expect(row.updated_at).toMatch(ISO_MILLISECONDS);
  const session = database
    .query<Record<string, unknown>, [string]>("SELECT * FROM sessions WHERE user_id = ?")
    .get(user.id)!;
  expect(session.expires_at).toMatch(ISO_MILLISECONDS);
  expect(String(session.expires_at) > String(row.created_at)).toBe(true);
});

test("expenses round-trip dates and tags, newest first", async () => {
  const user = await signUp("Grace");
  const older = await createExpense(user.id, {
    name: "Lunch",
    date: new Date("2026-12-01T04:00:00.000Z"),
    cost: 6.5,
    quantity: 1,
    tags: ["food"],
  });
  await createExpense(user.id, { name: "Bus", date: new Date("2026-12-02T00:30:00.000Z"), cost: 1.2, quantity: 2 });
  expect(older!.id).toMatch(UUID);

  const row = database.query<Record<string, unknown>, [string]>("SELECT * FROM expenses WHERE id = ?").get(older!.id)!;
  expect(row.date).toBe("2026-12-01T04:00:00.000Z");
  expect(row.tags).toBe('["food"]');
  expect(row.created_at).toMatch(ISO_MILLISECONDS);

  const expenses = await getExpenses(user.id);
  expect(expenses.map((expense) => expense.name)).toEqual(["Bus", "Lunch"]);
  expect(expenses[0]!.tags).toEqual([]);
  expect(expenses[1]!.date).toEqual(new Date("2026-12-01T04:00:00.000Z"));

  const updated = await updateExpense(older!.id, { tags: ["food", "school"] });
  expect(updated!.tags).toEqual(["food", "school"]);
  expect(updated!.updatedAt.getTime()).toBeGreaterThanOrEqual(older!.updatedAt.getTime());
});

test("posts list newest first with their authors, and deleting a user removes their records", async () => {
  const user = await signUp("Linus");
  await createPost(user.id, { content: "First" });
  await Bun.sleep(5);
  await createPost(user.id, { content: "Second", mediaUrl: "https://example.com/image.png" });
  const posts = (await getPostsWithUsers()).filter((post) => post.userId === user.id);
  expect(posts.map((post) => [post.content, post.user.name])).toEqual([
    ["Second", "Linus"],
    ["First", "Linus"],
  ]);

  database.run("DELETE FROM users WHERE id = ?", [user.id]);
  expect((await getPostsWithUsers()).some((post) => post.userId === user.id)).toBe(false);
});
