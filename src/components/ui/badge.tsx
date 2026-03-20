import type { ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]",
  {
    variants: {
      variant: {
        secondary: "border-border bg-secondary text-secondary-foreground",
        primary: "border-primary/15 bg-primary/[0.12] text-primary",
        success: "border-success/20 bg-success/[0.12] text-success",
        info: "border-borderStrong bg-muted text-info-foreground",
        warning: "border-warning/15 bg-warning/15 text-warning-foreground",
        destructive: "border-destructive/20 bg-destructive/[0.12] text-destructive",
        outline: "border-border bg-transparent text-muted-foreground"
      }
    },
    defaultVariants: {
      variant: "secondary"
    }
  }
);

export function Badge({
  className,
  children,
  variant
}: { className?: string; children: ReactNode } & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)}>{children}</span>;
}
