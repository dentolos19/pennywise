import { createContext, useContext } from "react";

import type { user } from "#/lib/database/schema";

export type User = typeof user.$inferSelect;

type AuthContextProps = {
  loading: boolean;
  /** Whether the last session check failed, which leaves the previous user in place. */
  failed: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  /** Reads the session again. It never rejects, and reports a failure through `failed`. */
  refresh: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextProps | null>(null);

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth must be used inside <AuthProvider>.");
  return auth;
}
