import type { ReactNode } from "react";

export function FilterBar({ children }: { children: ReactNode }) {
  return <div className="mb-4 rounded-lg border bg-card p-3 shadow-card">{children}</div>;
}
