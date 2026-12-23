import { createFileRoute } from "@tanstack/react-router";

import { respondToChat } from "#/lib/chat.server";
import { methodNotAllowed } from "#/lib/http.server";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: ({ request }) => respondToChat(request),
      ANY: methodNotAllowed("POST"),
    },
  },
});
