import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-[120px] w-full rounded-lg border border-input bg-surface px-3.5 py-3 text-sm font-medium text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground/90 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10 disabled:cursor-not-allowed disabled:bg-muted/[0.65] disabled:text-muted-foreground",
        className
      )}
      {...props}
    />
  );
}
