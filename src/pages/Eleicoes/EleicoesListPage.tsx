import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import {
  useEleicoes,
  useCreateEleicao,
  useDeleteEleicao,
  useRestoreEleicao,
  useUpdateEleicao
} from "@/api/hooks/eleicoes";
import { useMunicipios } from "@/api/hooks/municipios";
import type { Eleicao } from "@/api/types";
import { DataTable } from "@/components/data/DataTable";
import { Pagination } from "@/components/data/Pagination";
import { TrashFilter, type TrashMode } from "@/components/data/TrashFilter";
import { ConfirmDialog } from "@/components/data/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { publishToast } from "@/app/toastBus";
import { DatePt } from "@/components/common/DatePt";

interface FormState {
  id?: number;
  municipio_id: string;
  ano_eleicao: string;
  dt_eleicao: string;
  turno: string;
  cd_eleicao: string;
  cargo: string;
  tipo: string;
}

const emptyForm: FormState = {
  municipio_id: "",
  ano_eleicao: "",
  dt_eleicao: "",
  turno: "",
  cd_eleicao: "",
  cargo: "PREFEITO",
  tipo: "ORDINARIA"
};

export function EleicoesListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);

  const page = Number(searchParams.get("page") || 1);
  const perPage = Number(searchParams.get("per_page") || 15);
  const trashMode = (searchParams.get("trash") as TrashMode) || "active";

  const eleicoes = useEleicoes({ page, per_page: perPage, trashMode });
  const municipios = useMunicipios({ per_page: 200, trashMode: "with" });

  const createMutation = useCreateEleicao();
  const updateMutation = useUpdateEleicao();
  const deleteMutation = useDeleteEleicao();
  const restoreMutation = useRestoreEleicao();

  const columns: ColumnDef<Eleicao>[] = [
    {
      id: "ano_eleicao",
      accessorKey: "ano_eleicao",
      header: "Ano"
    },
    {
      id: "municipio",
      header: "Municipio",
      cell: ({ row }) => row.original.municipio?.nome || "-"
    },
    {
      id: "turno",
      accessorKey: "turno",
      header: "Turno"
    },
    {
      id: "dt_eleicao",
      header: "Data",
      cell: ({ row }) => <DatePt value={row.original.dt_eleicao} />
    },
    {
      id: "tipo",
      accessorKey: "tipo",
      header: "Tipo"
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
                  municipio_id: row.original.municipio_id ? String(row.original.municipio_id) : "",
                  ano_eleicao: row.original.ano_eleicao ? String(row.original.ano_eleicao) : "",
                  dt_eleicao: row.original.dt_eleicao || "",
                  turno: row.original.turno ? String(row.original.turno) : "",
                  cd_eleicao: row.original.cd_eleicao || "",
                  cargo: row.original.cargo || "",
                  tipo: row.original.tipo || ""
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
                      description: "TODO backend: implementar endpoint de restauracao para eleicoes.",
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
        <h3 className="text-lg font-semibold">Eleicoes</h3>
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
              setForm(emptyForm);
              setDialogOpen(true);
            }}
          >
            Nova eleicao
          </Button>
        </div>
      </div>

      <DataTable columns={columns} data={eleicoes.data?.items ?? []} />

      <Pagination
        pagination={eleicoes.data?.pagination ?? { currentPage: 1, perPage, total: 0, totalPages: 1 }}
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
            <DialogTitle>{form.id ? "Editar eleicao" : "Nova eleicao"}</DialogTitle>
          </DialogHeader>

          <form
            className="grid gap-3"
            onSubmit={async (event) => {
              event.preventDefault();
              const payload = {
                municipio_id: form.municipio_id ? Number(form.municipio_id) : null,
                ano_eleicao: form.ano_eleicao ? Number(form.ano_eleicao) : null,
                dt_eleicao: form.dt_eleicao || null,
                turno: form.turno ? Number(form.turno) : null,
                cd_eleicao: form.cd_eleicao || null,
                cargo: form.cargo || null,
                tipo: form.tipo || null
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
              <label className="mb-1 block text-xs font-medium">Municipio</label>
              <NativeSelect
                value={form.municipio_id}
                onChange={(event) => setForm((current) => ({ ...current, municipio_id: event.target.value }))}
              >
                <option value="">Selecione</option>
                {(municipios.data?.items ?? []).map((municipio) => (
                  <option key={municipio.id} value={municipio.id}>
                    {municipio.nome}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Ano</label>
                <Input
                  type="number"
                  value={form.ano_eleicao}
                  onChange={(event) => setForm((current) => ({ ...current, ano_eleicao: event.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Turno</label>
                <Input
                  type="number"
                  value={form.turno}
                  onChange={(event) => setForm((current) => ({ ...current, turno: event.target.value }))}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Data eleicao</label>
              <Input
                type="date"
                value={form.dt_eleicao}
                onChange={(event) => setForm((current) => ({ ...current, dt_eleicao: event.target.value }))}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Codigo eleicao</label>
              <Input
                value={form.cd_eleicao}
                onChange={(event) => setForm((current) => ({ ...current, cd_eleicao: event.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Cargo</label>
                <Input
                  value={form.cargo}
                  onChange={(event) => setForm((current) => ({ ...current, cargo: event.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Tipo</label>
                <Input value={form.tipo} onChange={(event) => setForm((current) => ({ ...current, tipo: event.target.value }))} />
              </div>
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
        title="Excluir eleicao"
        description="A eleicao sera marcada como excluida."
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