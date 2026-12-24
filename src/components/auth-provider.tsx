import { type ReactNode, useEffect, useState } from "react";

import { AuthContext, type User } from "#/hooks/use-auth";
import { authClient } from "#/lib/auth-client";

export default function AuthProvider(props: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const login = async (email: string, password: string) => {
    const { error } = await authClient.signIn.email({ email, password });
    if (error) throw error;
    await refresh();
  };

  const logout = async () => {
    const { error } = await authClient.signOut();
    if (error) throw error;
    setUser(null);
  };

  const register = async (email: string, password: string, name: string) => {
    const { error } = await authClient.signUp.email({ email, password, name });
    if (error) throw error;
    await refresh();
  };

  const refresh = async () => {
    const { data, error } = await authClient.getSession().catch((error: unknown) => ({ data: null, error }));
    setLoading(false);
    // A failed request says nothing about the session, so whoever was signed in stays signed in.
    setFailed(!!error);
    if (!error) setUser(data ? (data.user as User) : null);
  };

  useEffect(() => {
    void refresh();
  }, []);

  return (
    <AuthContext.Provider value={{ loading, failed, user, login, logout, register, refresh }}>
      {props.children}
    </AuthContext.Provider>
  );
}
