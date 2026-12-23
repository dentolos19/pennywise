import { expect, test } from "bun:test";

import { database } from "./environment";

const { getAuth } = await import("../src/lib/auth");
const { createExpense, deleteExpense, getExpense, getExpenses, updateExpense } = await import("../src/lib/expenses");
const { createPost, deletePost, getPost, getPostsWithUsers, updatePost } = await import("../src/lib/posts");
const { expenseInput, postInput } = await import("../src/lib/schemas");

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

  const updated = await updateExpense(user.id, older!.id, {
    name: "Lunch",
    date: older!.date,
    cost: 6.5,
    quantity: 1,
    tags: ["food", "school"],
  });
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

test("writes accept only the fields a user may set, so a record cannot be moved to another user", () => {
  const forged = { id: "forged", userId: "victim", createdAt: "2020-01-01T00:00:00.000Z" };
  expect(postInput.parse({ content: " Hello ", ...forged })).toEqual({ content: "Hello" });
  const expense = { name: "Lunch", date: new Date("2026-12-01T04:00:00.000Z"), cost: 6.5, quantity: 1 };
  expect(expenseInput.parse({ ...expense, ...forged })).toEqual(expense);

  expect(() => postInput.parse({ content: " " })).toThrow();
  expect(() => postInput.parse({ content: "Hello", mediaUrl: "javascript:alert(1)" })).toThrow();
  expect(() => postInput.parse({ content: "Hello", mediaUrl: "http://example.com/image.png" })).toThrow();
  expect(() => expenseInput.parse({ ...expense, cost: Number.NaN })).toThrow();
  expect(() => expenseInput.parse({ ...expense, date: "soon" })).toThrow();
  expect(() => expenseInput.parse({ ...expense, date: null })).toThrow();
  expect(() => expenseInput.parse({ ...expense, date: "9999-12-31T00:00:00.000Z" })).toThrow();
  expect(() => expenseInput.parse({ ...expense, cost: -6.5 })).toThrow();
  expect(() => expenseInput.parse({ ...expense, quantity: 0 })).toThrow();
  expect(() => expenseInput.parse({ ...expense, quantity: 1.5 })).toThrow();
});

test("a user cannot read, change, or delete another user's records", async () => {
  const owner = await signUp("Margaret");
  const other = await signUp("Mallory");
  const post = (await createPost(owner.id, { content: "Mine" }))!;
  const input = { name: "Lunch", date: new Date("2026-12-01T04:00:00.000Z"), cost: 6.5, quantity: 1 };
  const expense = (await createExpense(owner.id, input))!;

  expect(await getPost(other.id, post.id)).toBeUndefined();
  expect(await getExpense(other.id, expense.id)).toBeUndefined();
  await expect(updatePost(other.id, post.id, { content: "Changed" })).rejects.toThrow("Post not found.");
  await expect(updateExpense(other.id, expense.id, { ...input, cost: 1 })).rejects.toThrow("Expense not found.");
  await expect(deletePost(other.id, post.id)).rejects.toThrow("Post not found.");
  await expect(deleteExpense(other.id, expense.id)).rejects.toThrow("Expense not found.");

  expect(await getPost(owner.id, post.id)).toEqual(post);
  expect(await getExpense(owner.id, expense.id)).toEqual(expense);
  await deletePost(owner.id, post.id);
  await deleteExpense(owner.id, expense.id);
  expect(await getPost(owner.id, post.id)).toBeUndefined();
  expect(await getExpense(owner.id, expense.id)).toBeUndefined();
});
