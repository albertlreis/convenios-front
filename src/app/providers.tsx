import type { PropsWithChildren } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/app/queryClient";
import { AppToastProvider } from "@/components/ui/toast";
import { BackendStatusProvider } from "@/contexts/BackendStatusContext";
import { AuthProvider } from "@/contexts/AuthContext";

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <BackendStatusProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <AppToastProvider>{children}</AppToastProvider>
        </AuthProvider>
      </QueryClientProvider>
    </BackendStatusProvider>
  );
}
