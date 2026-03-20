import { formatMoney, formatMoneyCompact } from "@/utils/format";

export function Money({
  value,
  compact = false,
  className
}: {
  value: number | string | null | undefined;
  compact?: boolean;
  className?: string;
}) {
  const fullValue = formatMoney(value);
  const content = compact ? formatMoneyCompact(value) : fullValue;

  return (
    <span className={className} title={compact ? fullValue : undefined}>
      {content}
    </span>
  );
}
