import { createFileRoute } from "@tanstack/react-router";

import { getAuth } from "#/lib/auth";
import { methodNotAllowed } from "#/lib/http.server";

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: ({ request }) => getAuth().handler(request),
      POST: ({ request }) => getAuth().handler(request),
      ANY: methodNotAllowed("GET", "HEAD", "POST"),
    },
  },
});
