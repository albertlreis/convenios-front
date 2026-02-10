import { Skeleton } from "@/components/ui/skeleton";

export function SkeletonCard() {
  return (
    <div className="rounded-lg border bg-card p-4 shadow-card">
      <Skeleton className="mb-2 h-4 w-32" />
      <Skeleton className="h-6 w-48" />
    </div>
  );
}