import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import type { StatusTone } from "@/components/patterns/StatusBadge";
import { cn } from "@/utils/cn";

const accentClasses: Record<StatusTone, string> = {
  neutral: "bg-border",
  primary: "bg-primary",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive"
};

interface MetricCardProps {
  label: ReactNode;
  value: ReactNode;
  helper?: ReactNode;
  icon?: ReactNode;
  tone?: StatusTone;
  className?: string;
}

export function MetricCard({
  label,
  value,
  helper,
  icon,
  tone = "primary",
  className
}: MetricCardProps) {
  return (
    <Card className={cn("relative overflow-hidden border-border bg-card", className)}>
      <div className={cn("absolute inset-x-0 top-0 h-1.5", accentClasses[tone])} />
      <div className="mb-4 flex items-start justify-between gap-3 pt-2">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
          <div className="text-2xl font-semibold tracking-tight text-foreground md:text-[2rem]">{value}</div>
        </div>
        {icon ? (
          <div className={cn("inline-flex h-11 w-11 items-center justify-center rounded-md text-white shadow-sm", accentClasses[tone])}>
            {icon}
          </div>
        ) : null}
      </div>
      {helper ? <p className="text-sm leading-6 text-muted-foreground">{helper}</p> : null}
    </Card>
  );
}
