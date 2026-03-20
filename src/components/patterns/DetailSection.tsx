import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface DetailSectionProps {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

export function DetailSection({
  title,
  description,
  actions,
  children,
  className,
  contentClassName
}: DetailSectionProps) {
  return (
    <section className={cn("rounded-lg border border-border bg-card shadow-card", className)}>
      <div className="flex flex-col gap-3 border-b border-border px-4 py-4 md:flex-row md:items-start md:justify-between md:px-5">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-foreground">{title}</h2>
          {description ? <p className="text-sm leading-6 text-muted-foreground">{description}</p> : null}
        </div>
        {actions}
      </div>
      <div className={cn("px-4 py-4 md:px-5", contentClassName)}>{children}</div>
    </section>
  );
}
