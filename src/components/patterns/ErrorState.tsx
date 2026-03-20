import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { cn } from "@/utils/cn";

interface ErrorStateProps {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
  compact?: boolean;
}

export function ErrorState({
  title,
  description,
  action,
  className,
  compact = false
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-destructive/20 bg-destructive/[0.06] shadow-sm",
        compact ? "p-4" : "p-6 md:p-7",
        className
      )}
    >
      <div className={cn("flex gap-3", compact ? "items-start" : "items-center")}>
        <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-destructive/[0.12] text-destructive">
          <CircleAlert className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="font-semibold text-foreground">{title}</p>
          {description ? <p className="text-sm leading-6 text-muted-foreground">{description}</p> : null}
          {action ? <div className="pt-2">{action}</div> : null}
        </div>
      </div>
    </div>
  );
}
