import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

export function Badge({ className, children }: { className?: string; children: ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium", className)}>{children}</span>;
}
