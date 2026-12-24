import { mock } from "bun:test";

import { d1 } from "./sqlite";

/** One in-memory D1 database for the whole run, since the auth instance keeps the database it was created with. */
export const { binding, database } = d1();

/** A stand-in for a rate limit binding that allows a set number of requests per key, as one period would. */
export function rateLimit() {
  const counts = new Map<string, number>();
  const limiter = {
    allowed: 10,
    counts,
    async limit({ key }: { key: string }) {
      const count = (counts.get(key) ?? 0) + 1;
      counts.set(key, count);
      return { success: count <= limiter.allowed };
    },
  };
  return limiter;
}

export const chatLimit = rateLimit();

mock.module("cloudflare:workers", () => ({
  env: {
    BETTER_AUTH_SECRET: "test-secret-with-at-least-32-characters",
    BETTER_AUTH_URL: "http://localhost",
    CHAT_LIMIT: chatLimit,
    DATABASE: binding,
    OPENROUTER_API_KEY: "test-key",
    OPENROUTER_REFERER: "http://localhost",
    OPENROUTER_TITLE: "Pennywise (Test)",
  },
}));

/** Creates a user and returns it with the cookie of its session. */
export async function signUp(name: string) {
  const { getAuth } = await import("#/lib/auth.server");
  const { headers, response } = await getAuth().api.signUpEmail({
    body: { name, email: `${name.toLowerCase()}@example.com`, password: "a-long-test-password" },
    returnHeaders: true,
  });
  return { cookie: headers.getSetCookie()[0]!.split(";")[0]!, user: response.user };
}
