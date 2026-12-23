import handler, { createServerEntry } from "@tanstack/react-start/server-entry";

import { secureResponse } from "#/lib/http.server";

const PAGE_METHODS = new Set(["GET", "HEAD"]);

async function respond(request: Request) {
  const url = new URL(request.url);
  // The router redirects a trailing slash with a temporary 307, but each page has one permanent address. The absolute
  // URL keeps a path such as `//example.com/` on this origin.
  if (/.\/$/.test(url.pathname)) {
    url.pathname = url.pathname.replace(/\/+$/, "");
    return Response.redirect(url.href, 308);
  }
  // The router would render a page for any method.
  if (!PAGE_METHODS.has(request.method) && !/^\/(api|_serverFn)\//.test(url.pathname))
    return new Response(null, { headers: { Allow: "GET, HEAD" }, status: 405 });
  return handler.fetch(request);
}

export default createServerEntry({
  async fetch(request) {
    return secureResponse(await respond(request));
  },
});
