import type { ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/utils/cn";
import type { StatusTone } from "@/components/patterns/StatusBadge";

const toneClasses: Record<StatusTone, string> = {
  neutral: "border-border bg-card text-muted-foreground",
  primary: "border-primary/15 bg-primary/[0.07] text-primary",
  info: "border-borderStrong bg-muted text-info-foreground",
  success: "border-success/20 bg-success/[0.08] text-success",
  warning: "border-warning/20 bg-warning/[0.1] text-warning-foreground",
  danger: "border-destructive/20 bg-destructive/[0.08] text-destructive"
};

export function SummaryPill({
  label,
  value,
  className,
  tone = "neutral",
  onRemove
}: {
  label: ReactNode;
  value?: ReactNode;
  className?: string;
  tone?: StatusTone;
  onRemove?: () => void;
}) {
  const classes = cn(
    "inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium transition",
    toneClasses[tone],
    onRemove && "hover:border-border hover:bg-muted hover:text-foreground",
    className
  );

  if (onRemove) {
    return (
      <button className={classes} onClick={onRemove} type="button">
        <span className="text-muted-foreground">{label}</span>
        {value !== undefined ? <span className="font-semibold text-foreground">{value}</span> : null}
        <X className="h-3.5 w-3.5" />
      </button>
    );
  }

  return (
    <div className={classes}>
      <span className="text-muted-foreground">{label}</span>
      {value !== undefined ? <span className="font-semibold text-foreground">{value}</span> : null}
    </div>
  );
}
