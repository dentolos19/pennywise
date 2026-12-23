import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { env } from "cloudflare:workers";

import { getDatabase } from "#/lib/database";
import { account, session, user, verification } from "#/lib/database/schema";

function createAuth() {
  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    database: drizzleAdapter(getDatabase(), { provider: "sqlite", schema: { user, session, account, verification } }),
    emailAndPassword: {
      enabled: true,
    },
    user: {
      additionalFields: {
        description: {
          type: "string",
          required: false,
        },
        points: {
          type: "number",
          required: false,
          defaultValue: 0,
          input: false,
        },
        monthlyBudget: {
          type: "number",
          required: false,
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // 1 day
    },
    advanced: {
      // Cloudflare sets this header. The default, `x-forwarded-for`, can carry an address the client chose.
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] },
    },
  });
}

export type AppAuth = ReturnType<typeof createAuth>;

let _auth: AppAuth | null = null;

export function getAuth() {
  if (_auth) return _auth;

  const instance = createAuth();
  _auth = instance;
  return instance;
}

export async function requireUserId(headers: Headers) {
  const session = await getAuth().api.getSession({ headers });
  if (!session) throw new Error("Authentication required.");
  return session.user.id;
}
