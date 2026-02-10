import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/select";
import type { PaginationState } from "@/api/pagination";

interface Props {
  pagination: PaginationState;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
}

const perPageOptions = [15, 30, 50, 100];

export function Pagination({ pagination, onPageChange, onPerPageChange }: Props) {
  const { currentPage, totalPages, total, perPage } = pagination;

  return (
    <div className="mt-3 flex flex-col gap-2 rounded-md border bg-card p-3 text-sm md:flex-row md:items-center md:justify-between">
      <p>
        Pagina {currentPage} de {totalPages} ({total} registros)
      </p>
      <div className="flex items-center gap-2">
        <NativeSelect
          className="w-24"
          value={perPage}
          onChange={(event) => onPerPageChange(Number(event.target.value))}
        >
          {perPageOptions.map((option) => (
            <option key={option} value={option}>
              {option}/pag
            </option>
          ))}
        </NativeSelect>
        <Button variant="outline" size="sm" onClick={() => onPageChange(Math.max(1, currentPage - 1))}>
          Anterior
        </Button>
        <Button variant="outline" size="sm" onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}>
          Proxima
        </Button>
      </div>
    </div>
  );
}