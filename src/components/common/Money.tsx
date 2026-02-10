import { formatMoney } from "@/utils/format";

export function Money({ value }: { value: number | string | null | undefined }) {
  return <span>{formatMoney(value)}</span>;
}