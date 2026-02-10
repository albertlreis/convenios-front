import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import {
  useMandatos,
  useCreateMandato,
  useDeleteMandato,
  useRestoreMandato,
  useUpdateMandato
} from "@/api/hooks/mandatos";
import { useMunicipios } from "@/api/hooks/municipios";
import { usePrefeitos } from "@/api/hooks/prefeitos";
import { usePartidos } from "@/api/hooks/partidos";
import { useEleicoes } from "@/api/hooks/eleicoes";
import type { MandatoPrefeito } from "@/api/types";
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

const situacoes = ["EM_EXERCICIO", "AFASTADO", "CASSADO", "INTERINO", "ENCERRADO"] as const;

interface FormState {
  id?: number;
  municipio_id: string;
  prefeito_id: string;
  partido_id: string;
  eleicao_id: string;
  inicio: string;
  fim: string;
  mandato_consecutivo: string;
  reeleito: string;
  situacao: string;
}

const emptyForm: FormState = {
  municipio_id: "",
  prefeito_id: "",
  partido_id: "",
  eleicao_id: "",
  inicio: "",
  fim: "",
  mandato_consecutivo: "",
  reeleito: "",
  situacao: ""
};

export function MandatosListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);

  const page = Number(searchParams.get("page") || 1);
  const perPage = Number(searchParams.get("per_page") || 15);
  const trashMode = (searchParams.get("trash") as TrashMode) || "active";

  const mandatos = useMandatos({ page, per_page: perPage, trashMode });
  const municipios = useMunicipios({ per_page: 200, trashMode: "with" });
  const prefeitos = usePrefeitos({ per_page: 200, trashMode: "with" });
  const partidos = usePartidos({ per_page: 200, trashMode: "with" });
  const eleicoes = useEleicoes({ per_page: 200, trashMode: "with" });

  const createMutation = useCreateMandato();
  const updateMutation = useUpdateMandato();
  const deleteMutation = useDeleteMandato();
  const restoreMutation = useRestoreMandato();

  const columns: ColumnDef<MandatoPrefeito>[] = [
    {
      id: "prefeito",
      header: "Prefeito",
      cell: ({ row }) => row.original.prefeito?.nome_completo || "-"
    },
    {
      id: "municipio",
      header: "Municipio",
      cell: ({ row }) => row.original.municipio?.nome || "-"
    },
    {
      id: "partido",
      header: "Partido",
      cell: ({ row }) => row.original.partido?.sigla || "-"
    },
    {
      id: "situacao",
      accessorKey: "situacao",
      header: "Situacao"
    },
    {
      id: "mandato_consecutivo",
      accessorKey: "mandato_consecutivo",
      header: "Mandato"
    },
    {
      id: "periodo",
      header: "Periodo",
      cell: ({ row }) => `${row.original.inicio || "-"} ate ${row.original.fim || "-"}`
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
                  prefeito_id: row.original.prefeito_id ? String(row.original.prefeito_id) : "",
                  partido_id: row.original.partido_id ? String(row.original.partido_id) : "",
                  eleicao_id: row.original.eleicao_id ? String(row.original.eleicao_id) : "",
                  inicio: row.original.inicio || "",
                  fim: row.original.fim || "",
                  mandato_consecutivo: row.original.mandato_consecutivo ? String(row.original.mandato_consecutivo) : "",
                  reeleito:
                    row.original.reeleito === null || row.original.reeleito === undefined
                      ? ""
                      : row.original.reeleito
                        ? "1"
                        : "0",
                  situacao: row.original.situacao || ""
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
                      description: "TODO backend: implementar endpoint de restauracao para mandatos.",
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
        <h3 className="text-lg font-semibold">Mandatos</h3>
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
            Novo mandato
          </Button>
        </div>
      </div>

      <DataTable columns={columns} data={mandatos.data?.items ?? []} />

      <Pagination
        pagination={mandatos.data?.pagination ?? { currentPage: 1, perPage, total: 0, totalPages: 1 }}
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
            <DialogTitle>{form.id ? "Editar mandato" : "Novo mandato"}</DialogTitle>
          </DialogHeader>

          <form
            className="grid gap-3 md:grid-cols-2"
            onSubmit={async (event) => {
              event.preventDefault();
              const payload = {
                municipio_id: form.municipio_id ? Number(form.municipio_id) : null,
                prefeito_id: form.prefeito_id ? Number(form.prefeito_id) : null,
                partido_id: form.partido_id ? Number(form.partido_id) : null,
                eleicao_id: form.eleicao_id ? Number(form.eleicao_id) : null,
                inicio: form.inicio || null,
                fim: form.fim || null,
                mandato_consecutivo: form.mandato_consecutivo ? Number(form.mandato_consecutivo) : null,
                reeleito: form.reeleito === "" ? null : form.reeleito === "1",
                situacao: form.situacao || null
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

            <div>
              <label className="mb-1 block text-xs font-medium">Prefeito</label>
              <NativeSelect
                value={form.prefeito_id}
                onChange={(event) => setForm((current) => ({ ...current, prefeito_id: event.target.value }))}
              >
                <option value="">Selecione</option>
                {(prefeitos.data?.items ?? []).map((prefeito) => (
                  <option key={prefeito.id} value={prefeito.id}>
                    {prefeito.nome_completo || `Prefeito ${prefeito.id}`}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Partido</label>
              <NativeSelect
                value={form.partido_id}
                onChange={(event) => setForm((current) => ({ ...current, partido_id: event.target.value }))}
              >
                <option value="">Selecione</option>
                {(partidos.data?.items ?? []).map((partido) => (
                  <option key={partido.id} value={partido.id}>
                    {partido.sigla || `Partido ${partido.id}`}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Eleicao</label>
              <NativeSelect
                value={form.eleicao_id}
                onChange={(event) => setForm((current) => ({ ...current, eleicao_id: event.target.value }))}
              >
                <option value="">Selecione</option>
                {(eleicoes.data?.items ?? []).map((eleicao) => (
                  <option key={eleicao.id} value={eleicao.id}>
                    {eleicao.ano_eleicao || "-"} / turno {eleicao.turno || "-"}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Inicio</label>
              <Input type="date" value={form.inicio} onChange={(event) => setForm((current) => ({ ...current, inicio: event.target.value }))} />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Fim</label>
              <Input type="date" value={form.fim} onChange={(event) => setForm((current) => ({ ...current, fim: event.target.value }))} />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Mandato consecutivo</label>
              <NativeSelect
                value={form.mandato_consecutivo}
                onChange={(event) => setForm((current) => ({ ...current, mandato_consecutivo: event.target.value }))}
              >
                <option value="">Nao informado</option>
                <option value="1">1</option>
                <option value="2">2</option>
              </NativeSelect>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Reeleito</label>
              <NativeSelect
                value={form.reeleito}
                onChange={(event) => setForm((current) => ({ ...current, reeleito: event.target.value }))}
              >
                <option value="">Nao informado</option>
                <option value="1">Sim</option>
                <option value="0">Nao</option>
              </NativeSelect>
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-medium">Situacao</label>
              <NativeSelect
                value={form.situacao}
                onChange={(event) => setForm((current) => ({ ...current, situacao: event.target.value }))}
              >
                <option value="">Nao informado</option>
                {situacoes.map((situacao) => (
                  <option key={situacao} value={situacao}>
                    {situacao}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="md:col-span-2 flex justify-end gap-2">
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
        title="Excluir mandato"
        description="O mandato sera marcado como excluido."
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