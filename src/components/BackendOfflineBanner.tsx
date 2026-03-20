import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBackendStatus } from "@/contexts/BackendStatusContext";

export function BackendOfflineBanner() {
  const { backendStatus, recheck } = useBackendStatus();
  const [isChecking, setIsChecking] = useState(false);

  if (backendStatus !== "down") {
    return null;
  }

  return (
    <div className="fixed inset-x-2 top-2 z-[120] md:inset-x-4 md:top-4 xl:inset-x-5 2xl:inset-x-6">
      <div className="flex w-full items-center justify-between gap-3 rounded-2xl border border-destructive/20 bg-card/96 px-4 py-3 shadow-elevated backdrop-blur">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">Back-end indisponível</p>
            <p className="text-xs text-muted-foreground">Verifique se o servidor está rodando antes de continuar a navegação.</p>
          </div>
        </div>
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
