import { formatDatePt } from "@/utils/dates";

export function DatePt({ value }: { value?: string | null }) {
  return <span>{formatDatePt(value)}</span>;
}