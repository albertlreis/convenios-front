import type { ReactNode } from "react";
import { PageHeader } from "@/components/patterns/PageHeader";

interface PageHeroHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export function PageHeroHeader({
  title,
  description,
  eyebrow = "Painel administrativo",
  actions,
  children,
  icon,
  className
}: PageHeroHeaderProps) {
  return (
    <PageHeader
      actions={actions}
      className={className}
      description={description}
      eyebrow={eyebrow}
      icon={icon}
      title={title}
    >
      {children}
    </PageHeader>
  );
}
