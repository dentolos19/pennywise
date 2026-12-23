/** Answers the methods a server route does not handle, which would otherwise render an empty page. */
export function methodNotAllowed(...methods: string[]) {
  const headers = { Allow: [...methods, "OPTIONS"].join(", ") };
  return ({ request }: { request: Request }) =>
    new Response(null, { headers, status: request.method === "OPTIONS" ? 204 : 405 });
}
