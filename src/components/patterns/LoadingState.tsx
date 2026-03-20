import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionCard } from "@/components/patterns/SectionCard";
import { cn } from "@/utils/cn";

interface LoadingStateProps {
  title?: ReactNode;
  description?: ReactNode;
  className?: string;
  lines?: number;
}

export function LoadingState({
  title = "Carregando",
  description = "Aguarde enquanto os dados sao preparados.",
  className,
  lines = 3
}: LoadingStateProps) {
  return (
    <SectionCard className={className} description={description} title={title}>
      <div className={cn("space-y-3", lines > 3 && "space-y-2.5")}>
        <Skeleton className="h-10 w-full" />
        {Array.from({ length: lines }).map((_, index) => (
          <Skeleton key={index} className="h-4 w-full" />
        ))}
      </div>
    </SectionCard>
  );
}
