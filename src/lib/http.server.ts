const SECURITY_HEADERS = {
  "Content-Security-Policy": "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
  "Permissions-Policy": "camera=(), geolocation=(), microphone=(), payment=(), usb=()",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
};

// Route-specific policies, such as sandboxed images, take precedence over the defaults.
export function secureResponse(response: Response) {
  if (response.status === 101) return response;
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) if (!headers.has(name)) headers.set(name, value);
  return new Response(response.body, { headers, status: response.status, statusText: response.statusText });
}

/** Answers the methods a server route does not handle, which would otherwise render an empty page. */
export function methodNotAllowed(...methods: string[]) {
  const headers = { Allow: [...methods, "OPTIONS"].join(", ") };
  return ({ request }: { request: Request }) =>
    new Response(null, { headers, status: request.method === "OPTIONS" ? 204 : 405 });
}
