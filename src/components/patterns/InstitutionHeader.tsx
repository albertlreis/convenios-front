import type { ReactNode } from "react";
import { ActionBar } from "@/components/patterns/ActionBar";
import { cn } from "@/utils/cn";

interface InstitutionHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function InstitutionHeader({
  title,
  description,
  eyebrow = "Portal público",
  actions,
  children,
  className
}: InstitutionHeaderProps) {
  return (
    <header className={cn("rounded-lg border border-borderStrong bg-card shadow-card", className)}>
      <div className="flex flex-col gap-4 px-4 py-4 md:px-6 md:py-5 xl:flex-row xl:items-start xl:justify-between">
        <div className="flex min-w-0 gap-4">
          <div className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-md border border-borderStrong bg-muted text-sm font-bold uppercase tracking-[0.18em] text-link">
            SC
          </div>
          <div className="min-w-0 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">{eyebrow}</p>
            <div className="space-y-1">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
              {description ? <p className="max-w-4xl text-sm leading-6 text-muted-foreground">{description}</p> : null}
            </div>
          </div>
        </div>
        {actions ? <ActionBar className="xl:w-auto xl:flex-none">{actions}</ActionBar> : null}
      </div>
      {children ? <div className="border-t border-border px-4 py-4 md:px-6">{children}</div> : null}
    </header>
  );
}
