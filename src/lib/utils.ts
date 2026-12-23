export { cn } from "cn";

/** A page's `head` with its title. */
export function pageHead(title: string) {
  return () => ({ meta: [{ title: `${title} | Pennywise` }] });
}
