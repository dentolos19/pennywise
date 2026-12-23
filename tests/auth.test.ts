import { expect, test } from "bun:test";

import "./environment";

const { getAuth, requireUserId } = await import("../src/lib/auth");

test("a request needs a valid session cookie to act as a user", async () => {
  const { headers, response } = await getAuth().api.signUpEmail({
    body: { email: "session@example.com", password: "a-long-test-password", name: "Session" },
    returnHeaders: true,
  });
  const cookie = headers.getSetCookie()[0]!.split(";")[0]!;
  expect(cookie).toStartWith("better-auth.session_token=");
  expect(await requireUserId(new Headers({ cookie }))).toBe(response.user.id);

  await expect(requireUserId(new Headers())).rejects.toThrow("Authentication required.");
  await expect(requireUserId(new Headers({ cookie: `${cookie}x` }))).rejects.toThrow("Authentication required.");
});
