import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from "react";
import { checkBackendHealth } from "@/services/backendHealth";
import { subscribeBackendSignal } from "@/app/backendStatusBus";

export type BackendStatus = "unknown" | "up" | "down";

interface BackendStatusContextValue {
  backendStatus: BackendStatus;
  lastCheckedAt: number | null;
  recheck: () => Promise<void>;
}

const BackendStatusContext = createContext<BackendStatusContextValue | undefined>(undefined);

const POLL_INTERVAL_MS = 30_000;

export function BackendStatusProvider({ children }: PropsWithChildren) {
  const [backendStatus, setBackendStatus] = useState<BackendStatus>("unknown");
  const [lastCheckedAt, setLastCheckedAt] = useState<number | null>(null);
  const mountedRef = useRef(false);
  const inFlightRef = useRef<Promise<void> | null>(null);

  const updateStatus = useCallback((nextStatus: BackendStatus) => {
    setBackendStatus(nextStatus);
    setLastCheckedAt(Date.now());
  }, []);

  const recheck = useCallback(async () => {
    if (inFlightRef.current) {
      return inFlightRef.current;
    }

    const run = (async () => {
      const result = await checkBackendHealth();
      if (!mountedRef.current) {
        return;
      }
      updateStatus(result.ok ? "up" : "down");
    })();

    inFlightRef.current = run.finally(() => {
      inFlightRef.current = null;
    });

    return inFlightRef.current;
  }, [updateStatus]);

  useEffect(() => {
    mountedRef.current = true;
    void recheck();

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void recheck();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void recheck();
      }
    }, POLL_INTERVAL_MS);

    return () => {
      mountedRef.current = false;
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.clearInterval(intervalId);
    };
  }, [recheck]);

  useEffect(() => {
    return subscribeBackendSignal((nextStatus) => {
      if (!mountedRef.current) {
        return;
      }
      updateStatus(nextStatus);
    }, true);
  }, [updateStatus]);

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
