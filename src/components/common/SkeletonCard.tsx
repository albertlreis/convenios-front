import { Skeleton } from "@/components/ui/skeleton";

export function SkeletonCard() {
  return (
    <div className="rounded-xl border border-border bg-gradient-to-br from-card to-primary/[0.08] p-5 shadow-card">
      <Skeleton className="mb-3 h-4 w-28" />
      <Skeleton className="mb-2 h-8 w-40" />
      <Skeleton className="h-4 w-32" />
    </div>
  );
}
