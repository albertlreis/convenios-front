import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Table, Td, Th } from "@/components/ui/table";

interface DataTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  sort?: string;
  onSortChange?: (sort: string) => void;
}

function mapSort(sort?: string): SortingState {
  if (!sort) {
    return [];
  }
  const desc = sort.startsWith("-");
  return [{ id: desc ? sort.slice(1) : sort, desc }];
}

export function DataTable<TData>({ columns, data, sort, onSortChange }: DataTableProps<TData>) {
  const sorting = mapSort(sort);

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true
  });

  return (
    <div className="overflow-x-auto rounded-md border border-border bg-card">
      <Table>
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const isSorted = header.column.getIsSorted();
                return (
                  <Th
                    key={header.id}
                    className={header.column.getCanSort() ? "cursor-pointer select-none" : undefined}
                    onClick={() => {
                      if (!header.column.getCanSort() || !onSortChange) {
                        return;
                      }
                      const current = sort ?? "";
                      const id = header.column.id;
                      if (current === id) {
                        onSortChange(`-${id}`);
                        return;
                      }
                      if (current === `-${id}`) {
                        onSortChange(id);
                        return;
                      }
                      onSortChange(id);
                    }}
                  >
                    <span className="inline-flex items-center gap-1">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getCanSort() ? (
                        isSorted === "asc" ? (
                          <ArrowUp className="h-3 w-3" />
                        ) : isSorted === "desc" ? (
                          <ArrowDown className="h-3 w-3" />
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-60" />
                        )
                      ) : null}
                    </span>
                  </Th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id} className="transition-colors hover:bg-primary/[0.03]">
              {row.getVisibleCells().map((cell) => (
                <Td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</Td>
              ))}
            </tr>
          ))}
          {data.length === 0 ? (
            <tr>
              <Td className="text-center text-muted-foreground" colSpan={columns.length}>
                Nenhum registro encontrado.
              </Td>
            </tr>
          ) : null}
        </tbody>
      </Table>
    </div>
  );
}
