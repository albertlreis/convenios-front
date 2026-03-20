import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { Badge } from "@/components/ui/badge";

export type StatusTone = "neutral" | "primary" | "info" | "success" | "warning" | "danger";

const toneVariants: Record<StatusTone, "secondary" | "primary" | "info" | "success" | "warning" | "destructive"> =
  {
    neutral: "secondary",
    primary: "primary",
    info: "info",
    success: "success",
    warning: "warning",
    danger: "destructive"
  };

export function StatusBadge({
  children,
  className,
  tone = "neutral",
  showDot = true
}: {
  children: ReactNode;
  className?: string;
  tone?: StatusTone;
  showDot?: boolean;
}) {
  return (
    <Badge className={cn("gap-1.5 px-2.5 py-1", className)} variant={toneVariants[tone]}>
      {showDot ? <span className="h-1.5 w-1.5 rounded-full bg-current" /> : null}
      {children}
    </Badge>
  );
}
