import { mock } from "bun:test";

import { d1 } from "./sqlite";

/** One in-memory D1 database for the whole run, since the auth instance keeps the database it was created with. */
export const { binding, database } = d1();

/** A stand-in for the chat rate limit binding that allows a set number of requests per key, as one period would. */
export const chatLimit = {
  allowed: 10,
  counts: new Map<string, number>(),
  async limit({ key }: { key: string }) {
    const count = (chatLimit.counts.get(key) ?? 0) + 1;
    chatLimit.counts.set(key, count);
    return { success: count <= chatLimit.allowed };
  },
};

mock.module("cloudflare:workers", () => ({
  env: {
    BETTER_AUTH_SECRET: "test-secret-with-at-least-32-characters",
    BETTER_AUTH_URL: "http://localhost",
    CHAT_LIMIT: chatLimit,
    DATABASE: binding,
  },
}));
