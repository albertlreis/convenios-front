import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import {
  usePartidos,
  useCreatePartido,
  useDeletePartido,
  useRestorePartido,
  useUpdatePartido
} from "@/api/hooks/partidos";
import type { Partido } from "@/api/types";
import { DataTable } from "@/components/data/DataTable";
import { Pagination } from "@/components/data/Pagination";
import { TrashFilter, type TrashMode } from "@/components/data/TrashFilter";
import { ConfirmDialog } from "@/components/data/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { publishToast } from "@/app/toastBus";

export function PartidosListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<{ id?: number; sigla: string; nome: string; numero: string }>({
    sigla: "",
    nome: "",
    numero: ""
  });

  const page = Number(searchParams.get("page") || 1);
  const perPage = Number(searchParams.get("per_page") || 15);
  const trashMode = (searchParams.get("trash") as TrashMode) || "active";

  const partidos = usePartidos({ page, per_page: perPage, trashMode });
  const createMutation = useCreatePartido();
  const updateMutation = useUpdatePartido();
  const deleteMutation = useDeletePartido();
  const restoreMutation = useRestorePartido();

  const columns: ColumnDef<Partido>[] = [
    { id: "id", accessorKey: "id", header: "ID" },
    { id: "sigla", accessorKey: "sigla", header: "Sigla" },
    { id: "nome", accessorKey: "nome", header: "Nome" },
    { id: "numero", accessorKey: "numero", header: "Numero" },
    {
      id: "acoes",
      header: "",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" variant="ghost">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem
              onClick={() => {
                setForm({
                  id: row.original.id,
                  sigla: row.original.sigla || "",
                  nome: row.original.nome || "",
                  numero: row.original.numero ? String(row.original.numero) : ""
                });
                setDialogOpen(true);
              }}
            >
              Editar
            </DropdownMenuItem>
            {row.original.deleted_at ? (
              <DropdownMenuItem
                onClick={async () => {
                  try {
                    await restoreMutation.mutateAsync(row.original.id);
                  } catch {
                    publishToast({
                      title: "Restore indisponivel",
                      description: "TODO backend: implementar endpoint de restauracao para partidos.",
                      variant: "error"
                    });
                  }
                }}
              >
                Restaurar
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={() => setDeleteId(row.original.id)}>Excluir</DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
  ];

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Partidos</h3>
        <div className="flex items-center gap-2">
          <TrashFilter
            value={trashMode}
            onChange={(next) => {
              const params = new URLSearchParams(searchParams);
              params.set("trash", next);
              params.set("page", "1");
              setSearchParams(params);
            }}
          />
          <Button
            onClick={() => {
              setForm({ sigla: "", nome: "", numero: "" });
              setDialogOpen(true);
            }}
          >
            Novo partido
          </Button>
        </div>
      </div>

      <DataTable columns={columns} data={partidos.data?.items ?? []} />

      <Pagination
        pagination={partidos.data?.pagination ?? { currentPage: 1, perPage, total: 0, totalPages: 1 }}
        onPageChange={(nextPage) => {
          const params = new URLSearchParams(searchParams);
          params.set("page", String(nextPage));
          setSearchParams(params);
        }}
        onPerPageChange={(nextPerPage) => {
          const params = new URLSearchParams(searchParams);
          params.set("per_page", String(nextPerPage));
          params.set("page", "1");
          setSearchParams(params);
        }}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{form.id ? "Editar partido" : "Novo partido"}</DialogTitle>
          </DialogHeader>

          <form
            className="grid gap-3"
            onSubmit={async (event) => {
              event.preventDefault();
              const payload = {
                sigla: form.sigla || null,
                nome: form.nome || null,
                numero: form.numero ? Number(form.numero) : null
              };

              if (form.id) {
                await updateMutation.mutateAsync({ id: form.id, payload });
              } else {
                await createMutation.mutateAsync(payload);
              }

              setDialogOpen(false);
            }}
          >
            <div>
              <label className="mb-1 block text-xs font-medium">Sigla</label>
              <Input value={form.sigla} onChange={(event) => setForm((current) => ({ ...current, sigla: event.target.value }))} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Nome</label>
              <Input value={form.nome} onChange={(event) => setForm((current) => ({ ...current, nome: event.target.value }))} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Numero</label>
              <Input
                type="number"
                value={form.numero}
                onChange={(event) => setForm((current) => ({ ...current, numero: event.target.value }))}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">Salvar</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteId !== null}
        title="Excluir partido"
        description="O partido sera marcado como excluido."
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) {
            return;
          }
          await deleteMutation.mutateAsync(deleteId);
          setDeleteId(null);
        }}
      />
    </section>
  );
}