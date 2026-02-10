import { NativeSelect } from "@/components/ui/select";

export type TrashMode = "active" | "with" | "only";

export function TrashFilter({
  value,
  onChange
}: {
  value: TrashMode;
  onChange: (value: TrashMode) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <label className="text-xs font-medium text-muted-foreground">Lixeira</label>
      <NativeSelect
        className="w-44"
        value={value}
        onChange={(event) => onChange(event.target.value as TrashMode)}
      >
        <option value="active">Ativos</option>
        <option value="with">Com excluidos</option>
        <option value="only">Somente excluidos</option>
      </NativeSelect>
    </div>
  );
}