import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import { useCreateMandato, useDeleteMandato, useMandatos, useUpdateMandato } from "@/api/hooks/mandatos";
import { useMunicipios } from "@/api/hooks/municipios";
import { usePartidos } from "@/api/hooks/partidos";
import { usePrefeitos } from "@/api/hooks/prefeitos";
import type { MandatoPrefeito } from "@/api/types";
import { DataTable } from "@/components/data/DataTable";
import { Pagination } from "@/components/data/Pagination";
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

interface FormState {
  id?: number;
  municipio_id: string;
  prefeito_id: string;
  partido_id: string;
  ano_eleicao: string;
  cd_eleicao: string;
  dt_eleicao: string;
  nr_turno: string;
  nr_candidato: string;
  mandato_inicio: string;
  mandato_fim: string;
  mandato_consecutivo: string;
  reeleito: string;
}

const emptyForm: FormState = {
  municipio_id: "",
  prefeito_id: "",
  partido_id: "",
  ano_eleicao: "",
  cd_eleicao: "",
  dt_eleicao: "",
  nr_turno: "1",
  nr_candidato: "",
  mandato_inicio: "",
  mandato_fim: "",
  mandato_consecutivo: "",
  reeleito: ""
};

export function MandatosListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);

  const page = Number(searchParams.get("page") || 1);
  const perPage = Number(searchParams.get("per_page") || 15);

  const mandatos = useMandatos({ page, per_page: perPage });
  const municipios = useMunicipios({ per_page: 200 });
  const prefeitos = usePrefeitos({ per_page: 200 });
  const partidos = usePartidos({ per_page: 200 });

  const createMutation = useCreateMandato();
  const updateMutation = useUpdateMandato();
  const deleteMutation = useDeleteMandato();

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
      id: "eleicao",
      header: "Eleicao",
      cell: ({ row }) => `${row.original.ano_eleicao || "-"} / turno ${row.original.nr_turno || "-"}`
    },
    {
      id: "mandato_consecutivo",
      accessorKey: "mandato_consecutivo",
      header: "Mandato"
    },
    {
      id: "periodo",
      header: "Periodo",
      cell: ({ row }) => `${row.original.mandato_inicio || "-"} ate ${row.original.mandato_fim || "-"}`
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
                  ano_eleicao: row.original.ano_eleicao ? String(row.original.ano_eleicao) : "",
                  cd_eleicao: row.original.cd_eleicao ? String(row.original.cd_eleicao) : "",
                  dt_eleicao: row.original.dt_eleicao || "",
                  nr_turno: row.original.nr_turno ? String(row.original.nr_turno) : "1",
                  nr_candidato: row.original.nr_candidato ? String(row.original.nr_candidato) : "",
                  mandato_inicio: row.original.mandato_inicio || "",
                  mandato_fim: row.original.mandato_fim || "",
                  mandato_consecutivo: row.original.mandato_consecutivo ? String(row.original.mandato_consecutivo) : "",
                  reeleito:
                    row.original.reeleito === null || row.original.reeleito === undefined
                      ? ""
                      : row.original.reeleito
                        ? "1"
                        : "0"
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
        <h3 className="text-lg font-semibold">Mandatos</h3>
        <Button
          onClick={() => {
            setForm(emptyForm);
            setDialogOpen(true);
          }}
        >
          Novo mandato
        </Button>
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
                ano_eleicao: form.ano_eleicao ? Number(form.ano_eleicao) : null,
                cd_eleicao: form.cd_eleicao ? Number(form.cd_eleicao) : null,
                dt_eleicao: form.dt_eleicao || null,
                nr_turno: form.nr_turno ? Number(form.nr_turno) : null,
                nr_candidato: form.nr_candidato ? Number(form.nr_candidato) : null,
                mandato_inicio: form.mandato_inicio || null,
                mandato_fim: form.mandato_fim || null,
                mandato_consecutivo: form.mandato_consecutivo ? Number(form.mandato_consecutivo) : null,
                reeleito: form.reeleito === "" ? null : form.reeleito === "1"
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
                <option value="">Sem partido</option>
                {(partidos.data?.items ?? []).map((partido) => (
                  <option key={partido.id} value={partido.id}>
                    {partido.sigla || `Partido ${partido.id}`}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Ano eleicao</label>
              <Input
                type="number"
                value={form.ano_eleicao}
                onChange={(event) => setForm((current) => ({ ...current, ano_eleicao: event.target.value }))}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Codigo eleicao</label>
              <Input
                type="number"
                value={form.cd_eleicao}
                onChange={(event) => setForm((current) => ({ ...current, cd_eleicao: event.target.value }))}
              />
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
              <label className="mb-1 block text-xs font-medium">Turno</label>
              <NativeSelect
                value={form.nr_turno}
                onChange={(event) => setForm((current) => ({ ...current, nr_turno: event.target.value }))}
              >
                <option value="1">1</option>
                <option value="2">2</option>
              </NativeSelect>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Numero candidato</label>
              <Input
                type="number"
                value={form.nr_candidato}
                onChange={(event) => setForm((current) => ({ ...current, nr_candidato: event.target.value }))}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Inicio mandato</label>
              <Input
                type="date"
                value={form.mandato_inicio}
                onChange={(event) => setForm((current) => ({ ...current, mandato_inicio: event.target.value }))}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Fim mandato</label>
              <Input
                type="date"
                value={form.mandato_fim}
                onChange={(event) => setForm((current) => ({ ...current, mandato_fim: event.target.value }))}
              />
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
        description="O mandato sera removido permanentemente."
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
