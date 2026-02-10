import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import {
  usePrefeitos,
  useCreatePrefeito,
  useDeletePrefeito,
  useRestorePrefeito,
  useUpdatePrefeito
} from "@/api/hooks/prefeitos";
import type { Prefeito } from "@/api/types";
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
import { DatePt } from "@/components/common/DatePt";

export function PrefeitosListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<{
    id?: number;
    nome_completo: string;
    nome_urna: string;
    data_nascimento: string;
    chave: string;
  }>({
    nome_completo: "",
    nome_urna: "",
    data_nascimento: "",
    chave: ""
  });

  const page = Number(searchParams.get("page") || 1);
  const perPage = Number(searchParams.get("per_page") || 15);
  const trashMode = (searchParams.get("trash") as TrashMode) || "active";

  const prefeitos = usePrefeitos({ page, per_page: perPage, trashMode });
  const createMutation = useCreatePrefeito();
  const updateMutation = useUpdatePrefeito();
  const deleteMutation = useDeletePrefeito();
  const restoreMutation = useRestorePrefeito();

  const columns: ColumnDef<Prefeito>[] = [
    {
      id: "nome",
      header: "Nome completo",
      cell: ({ row }) => (
        <Link className="text-primary hover:underline" to={`/prefeitos/${row.original.id}`}>
          {row.original.nome_completo || "-"}
        </Link>
      )
    },
    {
      id: "urna",
      accessorKey: "nome_urna",
      header: "Nome urna"
    },
    {
      id: "nascimento",
      header: "Nascimento",
      cell: ({ row }) => <DatePt value={row.original.data_nascimento} />
    },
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
                  nome_completo: row.original.nome_completo || "",
                  nome_urna: row.original.nome_urna || "",
                  data_nascimento: row.original.data_nascimento || "",
                  chave: row.original.chave || ""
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
                      description: "TODO backend: implementar endpoint de restauracao para prefeitos.",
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
        <h3 className="text-lg font-semibold">Prefeitos</h3>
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
              setForm({ nome_completo: "", nome_urna: "", data_nascimento: "", chave: "" });
              setDialogOpen(true);
            }}
          >
            Novo prefeito
          </Button>
        </div>
      </div>

      <DataTable columns={columns} data={prefeitos.data?.items ?? []} />

      <Pagination
        pagination={prefeitos.data?.pagination ?? { currentPage: 1, perPage, total: 0, totalPages: 1 }}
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
            <DialogTitle>{form.id ? "Editar prefeito" : "Novo prefeito"}</DialogTitle>
          </DialogHeader>

          <form
            className="grid gap-3"
            onSubmit={async (event) => {
              event.preventDefault();
              const payload = {
                nome_completo: form.nome_completo || null,
                nome_urna: form.nome_urna || null,
                data_nascimento: form.data_nascimento || null,
                chave: form.chave || null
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
              <label className="mb-1 block text-xs font-medium">Nome completo</label>
              <Input
                value={form.nome_completo}
                onChange={(event) => setForm((current) => ({ ...current, nome_completo: event.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Nome urna</label>
              <Input
                value={form.nome_urna}
                onChange={(event) => setForm((current) => ({ ...current, nome_urna: event.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Data nascimento</label>
              <Input
                type="date"
                value={form.data_nascimento}
                onChange={(event) => setForm((current) => ({ ...current, data_nascimento: event.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Chave</label>
              <Input value={form.chave} onChange={(event) => setForm((current) => ({ ...current, chave: event.target.value }))} />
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
        title="Excluir prefeito"
        description="O prefeito sera marcado como excluido."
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