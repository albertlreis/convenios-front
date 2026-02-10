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
            "group pointer-events-auto relative mb-2 w-[360px] rounded-md border bg-card p-4 shadow-card",
            toast.variant === "error" && "border-destructive/30 bg-destructive/5",
            toast.variant === "success" && "border-emerald-200 bg-emerald-50"
          )}
        >
          <div className="grid gap-1">
            <ToastPrimitive.Title className="font-semibold text-sm">{toast.title}</ToastPrimitive.Title>
            {toast.description ? (
              <ToastPrimitive.Description className="text-xs text-muted-foreground">
                {toast.description}
              </ToastPrimitive.Description>
            ) : null}
          </div>
          <ToastPrimitive.Close className="absolute right-2 top-2 rounded p-1 text-muted-foreground hover:bg-muted">
            <X className="h-4 w-4" />
          </ToastPrimitive.Close>
        </ToastPrimitive.Root>
      ))}
      <ToastPrimitive.Viewport className="pointer-events-none fixed right-2 top-2 z-[100] flex w-[400px] max-w-full flex-col" />
    </ToastPrimitive.Provider>
  );
}