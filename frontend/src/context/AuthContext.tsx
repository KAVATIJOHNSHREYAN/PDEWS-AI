import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../lib/api";

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  full_name: string;
  role: "Admin" | "Manager" | "Engineer" | "Supervisor" | string;
  department: string;
  is_active: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (user: AuthUser) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem("pdews_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("pdews_token")
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (token && !user) {
      setIsLoading(true);
      api
        .get<AuthUser>("/auth/me")
        .then((res) => {
          setUser(res.data);
          localStorage.setItem("pdews_user", JSON.stringify(res.data));
        })
        .catch(() => {
          localStorage.removeItem("pdews_token");
          localStorage.removeItem("pdews_user");
          setToken(null);
          setUser(null);
        })
        .finally(() => setIsLoading(false));
    }
  }, [token, user]);

  const login = async (username: string, password: string) => {
    const res = await api.post<{ access_token: string; user: AuthUser }>(
      "/auth/login",
      { username, password }
    );
    localStorage.setItem("pdews_token", res.data.access_token);
    localStorage.setItem("pdews_user", JSON.stringify(res.data.user));
    setToken(res.data.access_token);
    setUser(res.data.user);
  };

  const logout = () => {
    api.post("/auth/logout").catch(() => {});
    localStorage.removeItem("pdews_token");
    localStorage.removeItem("pdews_user");
    setToken(null);
    setUser(null);
  };

  const updateUser = (updated: AuthUser) => {
    setUser(updated);
    localStorage.setItem("pdews_user", JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{ user, token, isLoading, login, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
