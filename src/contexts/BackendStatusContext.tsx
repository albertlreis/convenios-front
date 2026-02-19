import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from "react";
import { checkBackendHealth } from "@/services/backendHealth";
import { subscribeBackendSignal } from "@/app/backendStatusBus";

export type BackendStatus = "unknown" | "up" | "down";

interface BackendStatusContextValue {
  backendStatus: BackendStatus;
  lastCheckedAt: number | null;
  recheck: (options?: { force?: boolean }) => Promise<void>;
}

const BackendStatusContext = createContext<BackendStatusContextValue | undefined>(undefined);

export function BackendStatusProvider({ children }: PropsWithChildren) {
  const [backendStatus, setBackendStatus] = useState<BackendStatus>("unknown");
  const [lastCheckedAt, setLastCheckedAt] = useState<number | null>(null);
  const mountedRef = useRef(false);

  const updateStatus = useCallback((nextStatus: BackendStatus) => {
    setBackendStatus(nextStatus);
    setLastCheckedAt(Date.now());
  }, []);

  const recheck = useCallback(async (options?: { force?: boolean }) => {
    const result = await checkBackendHealth({ force: options?.force });
    if (!mountedRef.current) {
      return;
    }
    updateStatus(result.ok ? "up" : "down");
  }, [updateStatus]);

  useEffect(() => {
    mountedRef.current = true;
    void recheck({ force: true });

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void recheck();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      mountedRef.current = false;
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [recheck]);

  useEffect(() => {
    return subscribeBackendSignal((nextStatus) => {
      if (!mountedRef.current) {
        return;
      }
      if (nextStatus === "down") {
        void recheck();
      }
      updateStatus(nextStatus);
    }, true);
  }, [updateStatus, recheck]);

  const value = useMemo(
    () => ({
      backendStatus,
      lastCheckedAt,
      recheck
    }),
    [backendStatus, lastCheckedAt, recheck]
  );

  return <BackendStatusContext.Provider value={value}>{children}</BackendStatusContext.Provider>;
}

export function useBackendStatus() {
  const context = useContext(BackendStatusContext);

  if (!context) {
    throw new Error("useBackendStatus must be used within BackendStatusProvider");
  }

  return context;
}
