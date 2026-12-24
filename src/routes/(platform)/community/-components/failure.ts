/** The server's own message when it refused too many requests, or else the fallback. */
export function explainFailure(error: unknown, fallback: string) {
  return error instanceof Error && error.message.startsWith("Too many ") ? error.message : fallback;
}
