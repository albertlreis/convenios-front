import { Badge } from "@/components/ui/badge";

export function BadgeList({ values }: { values: string[] }) {
  if (!values.length) {
    return <span className="text-xs text-muted-foreground">-</span>;
  }

  return (
    <div className="flex flex-wrap gap-1">
      {values.map((value) => (
        <Badge key={value}>{value}</Badge>
      ))}
    </div>
  );
}