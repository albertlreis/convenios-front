import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/select";
import type { PaginationState } from "@/api/pagination";

interface Props {
  pagination: PaginationState;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
  perPageOptions?: number[];
  allowAll?: boolean;
}

const perPageOptions = [15, 30, 50, 100];

export function Pagination({
  pagination,
  onPageChange,
  onPerPageChange,
  perPageOptions: customPerPageOptions,
  allowAll = false
}: Props) {
  const { currentPage, totalPages, total, perPage } = pagination;
  const options = customPerPageOptions ?? perPageOptions;
  const selectValue = perPage === 0 ? "0" : String(perPage);

  return (
    <div className="mt-4 flex flex-col gap-3 rounded-md border border-border bg-card px-3 py-3 text-sm md:flex-row md:items-center md:justify-between">
      <p className="text-muted-foreground">
        Página <span className="font-semibold text-foreground">{currentPage}</span> de{" "}
        <span className="font-semibold text-foreground">{totalPages}</span> ({total} registros)
      </p>
      <div className="flex items-center gap-2">
        <NativeSelect
          className="w-24"
          value={selectValue}
          onChange={(event) => onPerPageChange(Number(event.target.value))}
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}/pag
            </option>
          ))}
          {allowAll ? <option value="0">Todos</option> : null}
        </NativeSelect>
        <Button variant="outline" size="sm" onClick={() => onPageChange(Math.max(1, currentPage - 1))}>
          Anterior
        </Button>
        <Button variant="outline" size="sm" onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}>
          Próxima
        </Button>
      </div>
    </div>
  );
}
