import { createFileRoute } from "@tanstack/react-router";
import { env } from "cloudflare:workers";

import { getAuth } from "#/lib/auth.server";
import { methodNotAllowed } from "#/lib/http.server";
import { limitAuthRequest } from "#/lib/rate-limit.server";

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: ({ request }) => getAuth().handler(request),
      POST: async ({ request }) => (await limitAuthRequest(request, env.AUTH_LIMIT)) ?? getAuth().handler(request),
      ANY: methodNotAllowed("GET", "HEAD", "POST"),
    },
  },
});
