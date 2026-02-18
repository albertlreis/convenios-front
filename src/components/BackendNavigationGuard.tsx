import { useEffect, useRef } from "react";
import { useBlocker } from "react-router-dom";
import { publishToast } from "@/app/toastBus";
import { useBackendStatus } from "@/contexts/BackendStatusContext";

export function BackendNavigationGuard() {
  const { backendStatus } = useBackendStatus();
  const lastToastAtRef = useRef(0);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      backendStatus === "down" &&
      `${currentLocation.pathname}${currentLocation.search}${currentLocation.hash}` !==
        `${nextLocation.pathname}${nextLocation.search}${nextLocation.hash}`
  );

  useEffect(() => {
    if (blocker.state !== "blocked") {
      return;
    }

    blocker.reset();

    const now = Date.now();
    if (now - lastToastAtRef.current > 1_500) {
      publishToast({
        title: "Navegacao bloqueada",
        description: "Back-end indisponivel. Tente novamente quando o servidor voltar.",
        variant: "error"
      });
      lastToastAtRef.current = now;
    }
  }, [blocker]);

  return null;
}
