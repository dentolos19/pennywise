export { cn } from "cn";

/** A page's `head` with its title. */
export function pageHead(title: string) {
  return () => ({ meta: [{ title: `${title} | Pennywise` }] });
}

/** Returns the items in a random order, without changing the original. */
export function shuffle<T>(items: readonly T[], random = Math.random) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}
