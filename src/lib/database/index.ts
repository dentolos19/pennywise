import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/d1";

import { relations } from "#/lib/database/schema";

export function getDatabase() {
  return drizzle(env.DATABASE, { relations });
}
