import { useCallback } from "react";
import { useNavigate, type NavigateOptions, type To } from "react-router-dom";
import { publishToast } from "@/app/toastBus";
import { useBackendStatus } from "@/contexts/BackendStatusContext";

export function useSafeNavigate() {
  const navigate = useNavigate();
  const { backendStatus } = useBackendStatus();

  return useCallback(
    (to: To | number, options?: NavigateOptions) => {
      if (backendStatus === "down") {
        publishToast({
          title: "Navegacao bloqueada",
          description: "Back-end indisponivel. Tente novamente quando o servidor voltar.",
          variant: "error"
        });
        return false;
      }

      if (typeof to === "number") {
        navigate(to);
      } else {
        navigate(to, options);
      }
      return true;
    },
    [backendStatus, navigate]
  );
}
