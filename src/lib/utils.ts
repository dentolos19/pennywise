export { cn } from "cn";

export function timeout(delay: number) {
  return new Promise((res) => setTimeout(res, delay));
}
