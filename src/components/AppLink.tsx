import { forwardRef, type MouseEvent } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { publishToast } from "@/app/toastBus";
import { useBackendStatus } from "@/contexts/BackendStatusContext";

export const AppLink = forwardRef<HTMLAnchorElement, LinkProps>(function AppLink(props, ref) {
  const { onClick, ...rest } = props;
  const { backendStatus } = useBackendStatus();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);

    if (event.defaultPrevented) {
      return;
    }

    if (backendStatus === "down") {
      event.preventDefault();
      publishToast({
        title: "Navegacao bloqueada",
        description: "Back-end indisponivel. Tente novamente quando o servidor voltar.",
        variant: "error"
      });
    }
  }

  return <Link {...rest} ref={ref} onClick={handleClick} />;
});
