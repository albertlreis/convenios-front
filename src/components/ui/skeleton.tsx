import { cn } from "@/utils/cn";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-shimmer rounded-lg bg-[length:200%_100%] bg-[linear-gradient(110deg,rgba(230,236,243,0.75),rgba(255,255,255,0.96),rgba(230,236,243,0.75))]",
        className
      )}
    />
  );
}
