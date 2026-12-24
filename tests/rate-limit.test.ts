import { expect, spyOn, test } from "bun:test";

import { limitAuthRequest, limitUserAction, RateLimitError } from "#/lib/rate-limit.server";

import { rateLimit } from "./helpers/environment";

function request(path: string, init: { ip?: string; method?: string } = {}) {
  const { ip = "203.0.113.7", method = "POST" } = init;
  return new Request(`https://pennywise.dennise.me/api/auth${path}`, {
    headers: ip ? { "cf-connecting-ip": ip } : {},
    method,
  });
}

test("sign-in and sign-up answer 429 once an IP is over the limit", async () => {
  const limiter = rateLimit();
  limiter.allowed = 1;
  expect(await limitAuthRequest(request("/sign-in/email"), limiter)).toBeUndefined();
  const response = await limitAuthRequest(request("/sign-up/email"), limiter);
  expect(response?.status).toBe(429);
  expect(response?.headers.get("Retry-After")).toBe("60");
  expect(await limitAuthRequest(request("/sign-in/email", { ip: "203.0.113.8" }), limiter)).toBeUndefined();
});

test("other auth requests are not counted", async () => {
  const limiter = rateLimit();
  await limitAuthRequest(request("/get-session"), limiter);
  await limitAuthRequest(request("/sign-out"), limiter);
  await limitAuthRequest(request("/sign-in/email", { method: "GET" }), limiter);
  await limitAuthRequest(request("/sign-in/email", { ip: "" }), limiter);
  expect(limiter.counts.size).toBe(0);
});

test("a failing limiter allows the request", async () => {
  const log = spyOn(console, "error").mockImplementation(() => {});
  const broken = { limit: () => Promise.reject(new Error("Unavailable.")) };
  expect(await limitAuthRequest(request("/sign-in/email"), broken)).toBeUndefined();
  expect(log).toHaveBeenCalledTimes(1);
  log.mockRestore();
});

test("user actions throw a RateLimitError once a user is over the limit", async () => {
  const limiter = rateLimit();
  limiter.allowed = 1;
  await limitUserAction(limiter, "alice", "Too many posts.");
  await expect(limitUserAction(limiter, "alice", "Too many posts.")).rejects.toThrow(RateLimitError);
  await expect(limitUserAction(limiter, "alice", "Too many posts.")).rejects.toThrow("Too many posts.");
  await limitUserAction(limiter, "bob", "Too many posts.");
});
