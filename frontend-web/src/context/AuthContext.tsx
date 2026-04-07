"use client";

import { apiRequest } from "@/lib/api";
import { clearAuth, getStoredUser, saveAuth } from "@/lib/auth";
import type { LoginResponseData } from "@/types/auth";
import type { User } from "@/types/user";
import { createContext, useEffect, useMemo, useState, type ReactNode } from "react";

interface AuthContextValue {
  user: User | null;
  ready: boolean;
  login: (username: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const storedUser = getStoredUser();
    if (storedUser) {
      setUser(storedUser);
    }
    setReady(true);
  }, []);

  async function login(username: string, password: string): Promise<User> {
    const response = await apiRequest<LoginResponseData>("/auth/login", {
      method: "POST",
      body: { username, password }
    });

    saveAuth(response.data.token, response.data.user);
    setUser(response.data.user);

    return response.data.user;
  }

  async function logout(): Promise<void> {
    try {
      // Invalidate the token on the server so it cannot be reused.
      await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      // If the server call fails (e.g. token already expired) we still
      // want to clear the local session so the user is logged out locally.
    } finally {
      clearAuth();
      setUser(null);
    }
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      login,
      logout
    }),
    [user, ready]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}