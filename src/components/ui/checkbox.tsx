import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";
import { cn } from "@/utils/cn";

export function Checkbox({ className, ...props }: CheckboxPrimitive.CheckboxProps & { className?: string }) {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        "h-4 w-4 rounded border border-input bg-card text-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator>
        <Check className="h-3 w-3" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}