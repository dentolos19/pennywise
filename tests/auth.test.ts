import { expect, test } from "bun:test";

import { parseUserInput } from "better-auth/db";

import { signUp } from "./helpers/environment";

const { getAuth, requireUserId } = await import("#/lib/auth.server");

test("a request needs a valid session cookie to act as a user", async () => {
  const { cookie, user } = await signUp("Session");
  expect(cookie).toStartWith("better-auth.session_token=");
  expect(await requireUserId(new Headers({ cookie }))).toBe(user.id);

  await expect(requireUserId(new Headers())).rejects.toThrow("Authentication required.");
  await expect(requireUserId(new Headers({ cookie: `${cookie}x` }))).rejects.toThrow("Authentication required.");
});

test("auth does not accept client-supplied point balances", () => {
  const options = getAuth().options;
  expect(parseUserInput(options, { points: 9000 }, "create").points).toBe(0);
  expect(() => parseUserInput(options, { points: 9000 }, "update")).toThrow();
  expect(parseUserInput(options, { points: 0 }, "update")).not.toHaveProperty("points");
});

test("auth limits the profile fields a user can write", async () => {
  const { cookie } = await signUp("Profile");
  const headers = new Headers({ cookie });
  const update = (body: Record<string, unknown>) => getAuth().api.updateUser({ body, headers });
  await update({ name: "Sam", description: "Saving up.", monthlyBudget: 250 });
  for (const body of [
    { name: " " },
    { name: "a".repeat(101) },
    { description: "a".repeat(1001) },
    { image: "http://tracker.example/pixel.png" },
    { monthlyBudget: -1 },
    { monthlyBudget: 1e12 },
    { monthlyBudget: "250" },
  ]) {
    await expect(update(body)).rejects.toThrow();
  }
  const session = await getAuth().api.getSession({ headers });
  expect(session!.user).toMatchObject({ name: "Sam", description: "Saving up.", monthlyBudget: 250 });
  await expect(
    getAuth().api.signUpEmail({
      body: { email: "long@example.com", password: "a-long-test-password", name: "a".repeat(101) },
    }),
  ).rejects.toThrow();
});

test("auth handles an unauthenticated session request", async () => {
  const response = await getAuth().handler(new Request("http://localhost/api/auth/get-session"));
  expect(response.status).toBe(200);
  expect(await response.json()).toBeNull();
});
