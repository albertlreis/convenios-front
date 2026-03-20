import type { ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export function Table({ className, children }: { className?: string; children: ReactNode }) {
  return <table className={cn("min-w-full border-collapse text-sm text-foreground", className)}>{children}</table>;
}

export function Th({
  children,
  className,
  ...props
}: { children: ReactNode; className?: string } & ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={cn(
        "border-b border-border bg-tablehead px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground",
        className
      )}
      {...props}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  className,
  ...props
}: { children: ReactNode; className?: string } & TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={cn("border-b border-border px-4 py-3.5 align-top text-sm", className)} {...props}>
      {children}
    </td>
  );
}
