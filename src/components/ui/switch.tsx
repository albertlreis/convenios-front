import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn } from "@/utils/cn";

export function Switch({ className, ...props }: SwitchPrimitive.SwitchProps & { className?: string }) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        "peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-border bg-muted/90 shadow-inner transition outline-none focus-visible:ring-4 focus-visible:ring-primary/10 data-[state=checked]:border-primary data-[state=checked]:bg-primary/90",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="pointer-events-none block h-5 w-5 rounded-full bg-card shadow-sm transition data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0" />
    </SwitchPrimitive.Root>
  );
}
