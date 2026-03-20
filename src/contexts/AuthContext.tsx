import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren
} from "react";
import { fetchCurrentUser, login as loginRequest, logout as logoutRequest, changePassword as changePasswordRequest } from "@/api/hooks/auth";
import { queryClient } from "@/app/queryClient";
import { setAuthFailureHandler } from "@/api/http";
import type { User } from "@/api/types";

type AuthStatus = "loading" | "authenticated" | "guest";

interface AuthContextValue {
  status: AuthStatus;
  user: User | null;
  isAuthenticated: boolean;
  login: (payload: { email: string; password: string }) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<User | null>;
  changePassword: (payload: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }) => Promise<User>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<User | null>(null);

  async function refreshUser() {
    try {
      const currentUser = await fetchCurrentUser();
      setUser(currentUser);
      setStatus("authenticated");
      return currentUser;
    } catch {
      setUser(null);
      setStatus("guest");
      return null;
    }
  }

  async function login(payload: { email: string; password: string }) {
    const authenticatedUser = await loginRequest(payload);
    setUser(authenticatedUser);
    setStatus("authenticated");
    return authenticatedUser;
  }

  async function logout() {
    try {
      await logoutRequest();
    } finally {
      queryClient.clear();
      setUser(null);
      setStatus("guest");
    }
  }

  async function changePassword(payload: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }) {
    const authenticatedUser = await changePasswordRequest(payload);
    setUser(authenticatedUser);
    setStatus("authenticated");
    return authenticatedUser;
  }

  useEffect(() => {
    void refreshUser();
  }, []);

  useEffect(() => {
    setAuthFailureHandler((payload) => {
      if (payload.status === 423 && payload.forcePasswordChange) {
        setUser((current) => (current ? { ...current, force_password_change: true } : current));
        setStatus("authenticated");
        return;
      }

      queryClient.clear();
      setUser(null);
      setStatus("guest");
    });

    return () => setAuthFailureHandler(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      isAuthenticated: status === "authenticated" && Boolean(user),
      login,
      logout,
      refreshUser,
      changePassword
    }),
    [status, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  }

  return context;
}
