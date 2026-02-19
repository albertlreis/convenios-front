import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useBackendStatus } from "@/contexts/BackendStatusContext";

export function BackendOfflineBanner() {
  const { backendStatus, recheck } = useBackendStatus();
  const [isChecking, setIsChecking] = useState(false);

  if (backendStatus !== "down") {
    return null;
  }

  return (
    <div className="fixed inset-x-0 top-0 z-[120] border-b border-destructive/30 bg-destructive/10 px-4 py-3 shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <p className="text-sm font-medium text-destructive">
          Back-end indisponivel. Verifique se o servidor esta rodando.
        </p>
        <Button
          size="sm"
          variant="destructive"
          disabled={isChecking}
          onClick={async () => {
            setIsChecking(true);
            try {
              await recheck({ force: true });
            } finally {
              setIsChecking(false);
            }
          }}
        >
          {isChecking ? "Verificando..." : "Tentar novamente"}
        </Button>
      </div>
    </div>
  );
}
