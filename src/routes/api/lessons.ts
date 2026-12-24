import { createFileRoute } from "@tanstack/react-router";

import lessons from "#/lib/data/lessons.json";
import { methodNotAllowed } from "#/lib/http.server";

export const Route = createFileRoute("/api/lessons")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const id = new URL(request.url).searchParams.get("id");
        if (!id) return Response.json(lessons);

        const lesson = lessons.find((lesson) => lesson.id === id);
        if (!lesson) return new Response("Not found.", { status: 404 });

        return Response.json(lesson);
      },
      ANY: methodNotAllowed("GET", "HEAD"),
    },
  },
});
