import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";
import { cn } from "@/utils/cn";

export function Checkbox({ className, ...props }: CheckboxPrimitive.CheckboxProps & { className?: string }) {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        "h-[18px] w-[18px] rounded-md border border-input bg-surface text-primary shadow-sm outline-none transition focus-visible:ring-4 focus-visible:ring-primary/10 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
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
