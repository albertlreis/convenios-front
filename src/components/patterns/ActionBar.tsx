import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/utils/cn";

interface ActionBarProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  align?: "start" | "end" | "between";
}

const alignClasses: Record<NonNullable<ActionBarProps["align"]>, string> = {
  start: "justify-start",
  end: "justify-start sm:justify-end",
  between: "justify-between"
};

export function ActionBar({
  children,
  className,
  align = "end",
  ...props
}: ActionBarProps) {
  return (
    <div
      className={cn("flex w-full flex-wrap items-center gap-2", alignClasses[align], className)}
      {...props}
    >
      {children}
    </div>
  );
}
