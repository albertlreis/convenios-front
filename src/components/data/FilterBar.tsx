import type { ReactNode } from "react";
import { FilterPanel } from "@/components/patterns/FilterPanel";

export function FilterBar({ children }: { children: ReactNode }) {
  return (
    <FilterPanel className="mb-4" contentClassName="space-y-0">
      {children}
    </FilterPanel>
  );
}
