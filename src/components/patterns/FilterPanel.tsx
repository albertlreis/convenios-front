import type { ReactNode } from "react";
import { SlidersHorizontal } from "lucide-react";
import { SectionCard } from "@/components/patterns/SectionCard";
import { cn } from "@/utils/cn";

interface FilterPanelProps {
  children: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
  contentClassName?: string;
}

export function FilterPanel({
  children,
  title = "Filtros",
  description,
  actions,
  className,
  contentClassName
}: FilterPanelProps) {
  return (
    <SectionCard
      actions={actions}
      className={cn("border-border bg-card", className)}
      contentClassName={cn("space-y-4", contentClassName)}
      description={description}
      title={
        <span className="inline-flex items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-muted text-primary">
            <SlidersHorizontal className="h-4 w-4" />
          </span>
          <span>{title}</span>
        </span>
      }
    >
      {children}
    </SectionCard>
  );
}
