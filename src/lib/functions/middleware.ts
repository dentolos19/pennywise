import { createMiddleware } from "@tanstack/react-start";
import { getRequestHeaders, setResponseHeader, setResponseStatus } from "@tanstack/react-start/server";

import { requireUserId } from "#/lib/auth.server";
import { RateLimitError } from "#/lib/rate-limit.server";

/**
 * Gives a server function the signed-in user's ID and rejects everyone else. The browser receives whatever a server
 * function throws, and a database error holds the statement and its values, so failures are logged here and replaced
 * with a generic message.
 */
export const requireUser = createMiddleware({ type: "function" }).server(async ({ next, serverFnMeta }) => {
  const userId = await requireUserId(getRequestHeaders());
  try {
    return await next({ context: { userId } });
  } catch (error) {
    if (error instanceof RateLimitError) {
      setResponseHeader("Retry-After", "60");
      setResponseStatus(429);
      throw error;
    }
    const cause = error instanceof Error && error.cause instanceof Error ? error.cause : error;
    console.error(
      JSON.stringify({ event: "server_function_failed", function: serverFnMeta.name, userId, reason: String(cause) }),
    );
    // oxlint-disable-next-line preserve-caught-error -- A cause would reach the browser with the error.
    throw new Error("Unable to complete the request.");
  }
});
