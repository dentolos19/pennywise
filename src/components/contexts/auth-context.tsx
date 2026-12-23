import { createContext, useContext, useEffect, useState } from "react";

import { authClient } from "#/lib/auth-client";

type User = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  description: string | null;
  points: number;
  monthlyBudget: number | null;
  createdAt: Date;
  updatedAt: Date;
};

type AuthContextProps = {
  loading: boolean;
  /** Whether the last session check failed, which leaves the previous user in place. */
  failed: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextProps>({
  loading: true,
  failed: false,
  user: null,
  login: () => {
    throw new Error("Function not implemented.");
  },
  logout: () => {
    throw new Error("Function not implemented.");
  },
  register: () => {
    throw new Error("Function not implemented.");
  },
  refresh: () => {
    throw new Error("Function not implemented.");
  },
});

export function useAuth() {
  return useContext(AuthContext);
}

export default function AuthProvider(props: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const login = async (email: string, password: string) => {
    const { data, error } = await authClient.signIn.email({
      email,
      password,
    });
    if (error) throw error;
    if (data) await refresh();
  };

  const logout = async () => {
    const { error } = await authClient.signOut();
    if (error) throw error;
    setUser(null);
  };

  const register = async (email: string, password: string, name?: string) => {
    const { data, error } = await authClient.signUp.email({
      email,
      password,
      name: name || email.split("@")[0],
    });
    if (error) throw error;
    if (data) await refresh();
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
