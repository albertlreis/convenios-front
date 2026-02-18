import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import { useCreatePrefeito, useDeletePrefeito, usePrefeitos, useUpdatePrefeito } from "@/api/hooks/prefeitos";
import type { Prefeito } from "@/api/types";
import { AppLink } from "@/components/AppLink";
import { DataTable } from "@/components/data/DataTable";
import { Pagination } from "@/components/data/Pagination";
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
import { DatePt } from "@/components/common/DatePt";

interface FormState {
  id?: number;
  legacy_id: string;
  nome_completo: string;
  nome_urna: string;
  dt_nascimento: string;
}

const emptyForm: FormState = {
  legacy_id: "",
  nome_completo: "",
  nome_urna: "",
  dt_nascimento: ""
};

export function PrefeitosListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);

  const page = Number(searchParams.get("page") || 1);
  const perPage = Number(searchParams.get("per_page") || 15);

  const prefeitos = usePrefeitos({ page, per_page: perPage });
  const createMutation = useCreatePrefeito();
  const updateMutation = useUpdatePrefeito();
  const deleteMutation = useDeletePrefeito();

  const columns: ColumnDef<Prefeito>[] = [
    {
      id: "nome",
      header: "Nome completo",
      cell: ({ row }) => (
        <AppLink className="text-primary hover:underline" to={`/prefeitos/${row.original.id}`}>
          {row.original.nome_completo || "-"}
        </AppLink>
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
      cell: ({ row }) => <DatePt value={row.original.dt_nascimento} />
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
                  legacy_id: row.original.legacy_id ? String(row.original.legacy_id) : "",
                  nome_completo: row.original.nome_completo || "",
                  nome_urna: row.original.nome_urna || "",
                  dt_nascimento: row.original.dt_nascimento || ""
                });
                setDialogOpen(true);
              }}
            >
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setDeleteId(row.original.id)}>Excluir</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
  ];

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Prefeitos</h3>
        <Button
          onClick={() => {
            setForm(emptyForm);
            setDialogOpen(true);
          }}
        >
          Novo prefeito
        </Button>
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
                legacy_id: form.legacy_id ? Number(form.legacy_id) : null,
                nome_completo: form.nome_completo || null,
                nome_urna: form.nome_urna || null,
                dt_nascimento: form.dt_nascimento || null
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
              <label className="mb-1 block text-xs font-medium">ID legado</label>
              <Input
                type="number"
                value={form.legacy_id}
                onChange={(event) => setForm((current) => ({ ...current, legacy_id: event.target.value }))}
              />
            </div>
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
                value={form.dt_nascimento}
                onChange={(event) => setForm((current) => ({ ...current, dt_nascimento: event.target.value }))}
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
        title="Excluir prefeito"
        description="O prefeito sera removido permanentemente."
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
