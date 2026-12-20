import { mock } from "bun:test";

import { d1 } from "./sqlite";

/** One in-memory D1 database for the whole run, since the auth instance keeps the database it was created with. */
export const { binding, database } = d1();

mock.module("cloudflare:workers", () => ({
  env: {
    BETTER_AUTH_SECRET: "test-secret-with-at-least-32-characters",
    BETTER_AUTH_URL: "http://localhost",
    DATABASE: binding,
  },
}));
