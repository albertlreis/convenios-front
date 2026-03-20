import type { ReactNode } from "react";
import { Landmark } from "lucide-react";
import { ActionBar } from "@/components/patterns/ActionBar";
import { cn } from "@/utils/cn";

interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  eyebrow = "Painel administrativo",
  actions,
  children,
  icon,
  className
}: PageHeaderProps) {
  return (
    <header className={cn("rounded-lg border border-border bg-card shadow-card", className)}>
      <div className="border-b border-border px-5 py-4 md:px-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0 space-y-3">
            <div className="inline-flex items-center gap-3 rounded-md border border-border bg-muted px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                {icon ?? <Landmark className="h-4 w-4" />}
              </span>
              {eyebrow}
            </div>
            <div className="space-y-1.5">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-[2rem]">{title}</h1>
              {description ? <p className="max-w-4xl text-sm leading-6 text-muted-foreground">{description}</p> : null}
            </div>
          </div>
          {actions ? <ActionBar className="xl:w-auto xl:flex-none">{actions}</ActionBar> : null}
        </div>
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2 px-5 py-3 md:px-6">{children}</div> : null}
    </header>
  );
}
