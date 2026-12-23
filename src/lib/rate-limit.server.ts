// The endpoints that take a password, which a bot can try again and again.
const CREDENTIAL_PATHS = new Set(["/api/auth/sign-in/email", "/api/auth/sign-up/email"]);

/** Counts a request against its key. A limiter that fails allows the request, so an outage never locks users out. */
export async function withinLimit(limiter: Pick<RateLimit, "limit">, key: string) {
  try {
    return (await limiter.limit({ key })).success;
  } catch (error) {
    console.error(JSON.stringify({ event: "rate_limit_failed", reason: String(error) }));
    return true;
  }
}

/** Thrown when a signed-in user sends too many requests to a rate-limited server function. */
export class RateLimitError extends Error {
  constructor(message = "Too many requests. Wait a minute and try again.") {
    super(message);
    this.name = "RateLimitError";
  }
}

/** Rejects a user action with a `RateLimitError` once the limiter refuses their key. */
export async function limitUserAction(limiter: Pick<RateLimit, "limit">, userId: string, message?: string) {
  if (!(await withinLimit(limiter, userId))) throw new RateLimitError(message);
}

/** Returns a 429 response when a client IP sent too many sign-in or sign-up requests. `alchemy dev` sends no IP. */
export async function limitAuthRequest(request: Request, limiter: Pick<RateLimit, "limit">) {
  const ip = request.headers.get("cf-connecting-ip");
  if (request.method !== "POST" || !ip || !CREDENTIAL_PATHS.has(new URL(request.url).pathname)) return;
  if (await withinLimit(limiter, ip)) return;
  return Response.json(
    { code: "RATE_LIMITED", message: "Too many attempts. Wait a minute and try again." },
    { headers: { "Retry-After": "60" }, status: 429 },
  );
}
