import * as React from "react";
import * as ToastPrimitive from "@radix-ui/react-toast";
import { X } from "lucide-react";
import { cn } from "@/utils/cn";
import { subscribeToast, type ToastEvent } from "@/app/toastBus";

export function AppToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<Array<ToastEvent & { id: number }>>([]);

  React.useEffect(() => {
    return subscribeToast((payload) => {
      setItems((current) => [...current, { ...payload, id: Date.now() + Math.random() }]);
    });
  }, []);

  return (
    <ToastPrimitive.Provider duration={4500} swipeDirection="right">
      {children}
      {items.map((toast) => (
        <ToastPrimitive.Root
          key={toast.id}
          open
          onOpenChange={(open) => {
            if (!open) {
              setItems((current) => current.filter((item) => item.id !== toast.id));
            }
          }}
          className={cn(
            "group pointer-events-auto relative mb-2 w-[360px] rounded-xl border border-border bg-card p-4 shadow-elevated backdrop-blur",
            toast.variant === "error" && "border-destructive/20 bg-destructive/5",
            toast.variant === "success" && "border-success/20 bg-success/10",
            !toast.variant && "border-info/20 bg-info/10"
          )}
        >
          <div className="grid gap-1">
            <ToastPrimitive.Title className="text-sm font-semibold text-foreground">{toast.title}</ToastPrimitive.Title>
            {toast.description ? (
              <ToastPrimitive.Description className="text-xs text-muted-foreground">
                {toast.description}
              </ToastPrimitive.Description>
            ) : null}
          </div>
          <ToastPrimitive.Close className="absolute right-2 top-2 rounded-full p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground">
            <X className="h-4 w-4" />
          </ToastPrimitive.Close>
        </ToastPrimitive.Root>
      ))}
      <ToastPrimitive.Viewport className="pointer-events-none fixed right-3 top-3 z-[100] flex w-[400px] max-w-[calc(100vw-1.5rem)] flex-col" />
    </ToastPrimitive.Provider>
  );
}
