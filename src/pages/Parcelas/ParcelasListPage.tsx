import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import {
  useParcelas,
  useCreateParcela,
  useDeleteParcela,
  usePatchParcelaPagamento,
  useRestoreParcela,
  useUpdateParcela
} from "@/api/hooks/parcelas";
import type { Parcela } from "@/api/types";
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
import { Money } from "@/components/common/Money";

interface FormState {
  id?: number;
  convenio_id: string;
  numero: string;
  valor_previsto: string;
  valor_pago: string;
  data_pagamento: string;
  nota_empenho: string;
  data_ne: string;
  valor_empenhado: string;
  situacao: string;
  observacoes: string;
}

const emptyForm: FormState = {
  convenio_id: "",
  numero: "",
  valor_previsto: "",
  valor_pago: "",
  data_pagamento: "",
  nota_empenho: "",
  data_ne: "",
  valor_empenhado: "",
  situacao: "PREVISTA",
  observacoes: ""
};

export function ParcelasListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);

  const page = Number(searchParams.get("page") || 1);
  const perPage = Number(searchParams.get("per_page") || 15);
  const trashMode = (searchParams.get("trash") as TrashMode) || "active";

  const parcelas = useParcelas({ page, per_page: perPage, trashMode });
  const createMutation = useCreateParcela();
  const updateMutation = useUpdateParcela();
  const patchPagamento = usePatchParcelaPagamento();
  const deleteMutation = useDeleteParcela();
  const restoreMutation = useRestoreParcela();

  const columns: ColumnDef<Parcela>[] = [
    { id: "id", accessorKey: "id", header: "ID" },
    { id: "convenio_id", accessorKey: "convenio_id", header: "Convenio" },
    { id: "numero", accessorKey: "numero", header: "Parcela" },
    { id: "situacao", accessorKey: "situacao", header: "Situacao" },
    {
      id: "valor_previsto",
      header: "Previsto",
      cell: ({ row }) => <Money value={row.original.valor_previsto} />
    },
    {
      id: "valor_pago",
      header: "Pago",
      cell: ({ row }) => <Money value={row.original.valor_pago} />
    },
    {
      id: "data_pagamento",
      header: "Data pagamento",
      cell: ({ row }) => <DatePt value={row.original.data_pagamento} />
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
                  convenio_id: row.original.convenio_id ? String(row.original.convenio_id) : "",
                  numero: row.original.numero ? String(row.original.numero) : "",
                  valor_previsto: row.original.valor_previsto ? String(row.original.valor_previsto) : "",
                  valor_pago: row.original.valor_pago ? String(row.original.valor_pago) : "",
                  data_pagamento: row.original.data_pagamento || "",
                  nota_empenho: row.original.nota_empenho || "",
                  data_ne: row.original.data_ne || "",
                  valor_empenhado: row.original.valor_empenhado ? String(row.original.valor_empenhado) : "",
                  situacao: row.original.situacao || "PREVISTA",
                  observacoes: row.original.observacoes || ""
                });
                setDialogOpen(true);
              }}
            >
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={async () => {
                await patchPagamento.mutateAsync({
                  id: row.original.id,
                  payload: {
                    data_pagamento: row.original.data_pagamento,
                    valor_pago: row.original.valor_pago,
                    valor_previsto: row.original.valor_previsto,
                    nota_empenho: row.original.nota_empenho,
                    data_ne: row.original.data_ne,
                    valor_empenhado: row.original.valor_empenhado,
                    situacao: row.original.situacao,
                    observacoes: row.original.observacoes
                  }
                });
                publishToast({ title: "Pagamento atualizado", variant: "success" });
              }}
            >
              Reaplicar PATCH pagamento
            </DropdownMenuItem>
            {row.original.deleted_at ? (
              <DropdownMenuItem
                onClick={async () => {
                  try {
                    await restoreMutation.mutateAsync(row.original.id);
                  } catch {
                    publishToast({
                      title: "Restore indisponivel",
                      description: "TODO backend: implementar endpoint de restauracao para parcelas.",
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
        <h3 className="text-lg font-semibold">Parcelas</h3>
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
            Nova parcela
          </Button>
        </div>
      </div>

      <DataTable columns={columns} data={parcelas.data?.items ?? []} />

      <Pagination
        pagination={parcelas.data?.pagination ?? { currentPage: 1, perPage, total: 0, totalPages: 1 }}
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
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{form.id ? "Editar parcela" : "Nova parcela"}</DialogTitle>
          </DialogHeader>

          <form
            className="grid gap-3 lg:grid-cols-2"
            onSubmit={async (event) => {
              event.preventDefault();
              const payload = {
                convenio_id: form.convenio_id ? Number(form.convenio_id) : null,
                numero: form.numero ? Number(form.numero) : null,
                valor_previsto: form.valor_previsto ? Number(form.valor_previsto) : null,
                valor_pago: form.valor_pago ? Number(form.valor_pago) : null,
                data_pagamento: form.data_pagamento || null,
                nota_empenho: form.nota_empenho || null,
                data_ne: form.data_ne || null,
                valor_empenhado: form.valor_empenhado ? Number(form.valor_empenhado) : null,
                situacao: form.situacao || null,
                observacoes: form.observacoes || null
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
              <label className="mb-1 block text-xs font-medium">Convenio ID</label>
              <Input
                type="number"
                value={form.convenio_id}
                onChange={(event) => setForm((current) => ({ ...current, convenio_id: event.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Numero da parcela</label>
              <Input type="number" value={form.numero} onChange={(event) => setForm((current) => ({ ...current, numero: event.target.value }))} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Valor previsto</label>
              <Input
                type="number"
                step="0.01"
                min={0}
                value={form.valor_previsto}
                onChange={(event) => setForm((current) => ({ ...current, valor_previsto: event.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Valor pago</label>
              <Input
                type="number"
                step="0.01"
                min={0}
                value={form.valor_pago}
                onChange={(event) => setForm((current) => ({ ...current, valor_pago: event.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Data pagamento</label>
              <Input type="date" value={form.data_pagamento} onChange={(event) => setForm((current) => ({ ...current, data_pagamento: event.target.value }))} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Situacao</label>
              <NativeSelect
                value={form.situacao}
                onChange={(event) => setForm((current) => ({ ...current, situacao: event.target.value }))}
              >
                <option value="PREVISTA">PREVISTA</option>
                <option value="PAGA">PAGA</option>
                <option value="CANCELADA">CANCELADA</option>
              </NativeSelect>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Nota de empenho</label>
              <Input value={form.nota_empenho} onChange={(event) => setForm((current) => ({ ...current, nota_empenho: event.target.value }))} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Data NE</label>
              <Input type="date" value={form.data_ne} onChange={(event) => setForm((current) => ({ ...current, data_ne: event.target.value }))} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Valor empenhado</label>
              <Input
                type="number"
                step="0.01"
                min={0}
                value={form.valor_empenhado}
                onChange={(event) => setForm((current) => ({ ...current, valor_empenhado: event.target.value }))}
              />
            </div>
            <div className="lg:col-span-2">
              <label className="mb-1 block text-xs font-medium">Observacoes</label>
              <Input value={form.observacoes} onChange={(event) => setForm((current) => ({ ...current, observacoes: event.target.value }))} />
            </div>
            <div className="lg:col-span-2 sticky bottom-0 z-10 w-full bg-card/95 pt-4 pb-2 flex justify-end gap-2">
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
        title="Excluir parcela"
        description="A parcela sera marcada como excluida."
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