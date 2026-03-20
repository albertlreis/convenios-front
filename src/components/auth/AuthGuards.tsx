import type { PropsWithChildren } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

function AuthLoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#eef1f4] px-6">
      <div className="rounded-xl border border-border bg-card px-6 py-5 text-sm text-muted-foreground shadow-soft">
        Validando sessão...
      </div>
    </div>
  );
}

export function RequireAuth({ children }: PropsWithChildren) {
  const location = useLocation();
  const { status, user } = useAuth();

  if (status === "loading") {
    return <AuthLoadingScreen />;
  }

  if (status !== "authenticated" || !user) {
    return <Navigate replace state={{ from: location.pathname }} to="/login" />;
  }

  if (user.force_password_change) {
    return <Navigate replace to="/trocar-senha" />;
  }

  return <>{children}</>;
}

export function RequirePasswordChange({ children }: PropsWithChildren) {
  const { status, user } = useAuth();

  if (status === "loading") {
    return <AuthLoadingScreen />;
  }

  if (status !== "authenticated" || !user) {
    return <Navigate replace to="/login" />;
  }

  if (!user.force_password_change) {
    return <Navigate replace to="/" />;
  }

  return <>{children}</>;
}

export function GuestOnly({ children }: PropsWithChildren) {
  const { status, user } = useAuth();

  if (status === "loading") {
    return <AuthLoadingScreen />;
  }

  if (status === "authenticated" && user) {
    return <Navigate replace to={user.force_password_change ? "/trocar-senha" : "/"} />;
  }

  return <>{children}</>;
}
