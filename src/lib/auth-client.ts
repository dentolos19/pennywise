import { createAuthClient } from "better-auth/client";
import { inferAdditionalFields } from "better-auth/client/plugins";

import type { AppAuth } from "#/lib/auth.server";

// The app and its auth routes share an origin, so the client uses the page's own origin.
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<AppAuth>()],
});
