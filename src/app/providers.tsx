import type { PropsWithChildren } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { queryClient } from "@/app/queryClient";
import { AppToastProvider } from "@/components/ui/toast";
import { BackendStatusProvider } from "@/contexts/BackendStatusContext";

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <BackendStatusProvider>
      <QueryClientProvider client={queryClient}>
        <AppToastProvider>{children}</AppToastProvider>
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    </BackendStatusProvider>
  );
}
