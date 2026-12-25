import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { env } from "cloudflare:workers";

import { getDatabase } from "#/lib/database";
import { account, session, user, verification } from "#/lib/database/schema";
import { budgetInput, descriptionInput, profileInput } from "#/lib/schemas";

/** Better Auth accepts any string for its own fields, and other users see the name. */
async function checkProfile(data: Record<string, unknown>) {
  const { error } = profileInput.safeParse(data);
  if (error) throw new APIError("BAD_REQUEST", { code: "INVALID_PROFILE", message: "Invalid profile data." });
}

function createAuth() {
  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    database: drizzleAdapter(getDatabase(), { provider: "sqlite", schema: { user, session, account, verification } }),
    emailAndPassword: {
      enabled: true,
    },
    databaseHooks: {
      user: {
        create: { before: checkProfile },
        update: { before: checkProfile },
      },
    },
    user: {
      additionalFields: {
        description: {
          type: "string",
          required: false,
          validator: { input: descriptionInput },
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
          validator: { input: budgetInput },
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // 1 day
    },
    advanced: {
      cookiePrefix: "pennywise",
      cookies: { session_token: { name: "pennywise.sessionToken" } },
      // Cloudflare sets this header. The default, `x-forwarded-for`, can carry an address the client chose.
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] },
    },
  });
}

export type AppAuth = ReturnType<typeof createAuth>;

let auth: AppAuth | undefined;

export function getAuth() {
  auth ??= createAuth();
  return auth;
}

export async function requireUserId(headers: Headers) {
  const session = await getAuth().api.getSession({ headers });
  if (!session) throw new Error("Authentication required.");
  return session.user.id;
}
