import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import { useMunicipios, useCreateMunicipio, useDeleteMunicipio, useRestoreMunicipio, useUpdateMunicipio } from "@/api/hooks/municipios";
import { useMunicipioDemografias } from "@/api/hooks/municipioDemografias";
import type { Municipio, MunicipioDemografia } from "@/api/types";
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
import { formatInteger } from "@/utils/format";

interface MunicipioFormState {
  id?: number;
  nome: string;
  uf: string;
  codigo_ibge: string;
  codigo_tse: string;
  regiao_id: string;
}

const emptyForm: MunicipioFormState = {
  nome: "",
  uf: "PA",
  codigo_ibge: "",
  codigo_tse: "",
  regiao_id: ""
};

function buildDemografiaMap(items: MunicipioDemografia[]) {
  const map = new Map<number, MunicipioDemografia>();

  items.forEach((item) => {
    const previous = map.get(item.municipio_id);
    if (!previous || item.ano_ref > previous.ano_ref) {
      map.set(item.municipio_id, item);
    }
  });

  return map;
}

export function MunicipiosListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formState, setFormState] = useState<MunicipioFormState>(emptyForm);

  const page = Number(searchParams.get("page") || 1);
  const perPage = Number(searchParams.get("per_page") || 15);
  const trashMode = (searchParams.get("trash") as TrashMode) || "active";

  const municipios = useMunicipios({ page, per_page: perPage, trashMode });
  const demografias = useMunicipioDemografias({ per_page: 2000, trashMode: "with" });

  const createMutation = useCreateMunicipio();
  const updateMutation = useUpdateMunicipio();
  const deleteMutation = useDeleteMunicipio();
  const restoreMutation = useRestoreMunicipio();

  const demografiaMap = useMemo(() => buildDemografiaMap(demografias.data?.items ?? []), [demografias.data?.items]);

  const columns: ColumnDef<Municipio>[] = [
    {
      id: "nome",
      accessorKey: "nome",
      header: "Municipio",
      cell: ({ row }) => (
        <Link to={`/municipios/${row.original.id}`} className="text-primary hover:underline">
          {row.original.nome}
        </Link>
      )
    },
    {
      id: "regiao",
      header: "Regiao",
      cell: ({ row }) => row.original.regiao_integracao?.descricao || "-"
    },
    {
      id: "codigo_ibge",
      accessorKey: "codigo_ibge",
      header: "IBGE"
    },
    {
      id: "codigo_tse",
      accessorKey: "codigo_tse",
      header: "TSE"
    },
    {
      id: "populacao",
      header: "Populacao",
      cell: ({ row }) => formatInteger(demografiaMap.get(row.original.id)?.populacao ?? 0)
    },
    {
      id: "eleitores",
      header: "Eleitores",
      cell: ({ row }) => formatInteger(demografiaMap.get(row.original.id)?.eleitores ?? 0)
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
                setFormState({
                  id: row.original.id,
                  nome: row.original.nome,
                  uf: row.original.uf || "PA",
                  codigo_ibge: row.original.codigo_ibge || "",
                  codigo_tse: row.original.codigo_tse ? String(row.original.codigo_tse) : "",
                  regiao_id: row.original.regiao_id ? String(row.original.regiao_id) : ""
                });
                setFormOpen(true);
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
                      description: "TODO backend: implementar endpoint de restauracao para municipios.",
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
        <h3 className="text-lg font-semibold">Municipios</h3>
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
              setFormState(emptyForm);
              setFormOpen(true);
            }}
          >
            Novo municipio
          </Button>
        </div>
      </div>

      <DataTable columns={columns} data={municipios.data?.items ?? []} />

      <Pagination
        pagination={
          municipios.data?.pagination ?? {
            currentPage: 1,
            perPage,
            total: 0,
            totalPages: 1
          }
        }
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

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{formState.id ? "Editar municipio" : "Novo municipio"}</DialogTitle>
          </DialogHeader>

          <form
            className="grid gap-3"
            onSubmit={async (event) => {
              event.preventDefault();
              const payload = {
                nome: formState.nome || null,
                uf: formState.uf || null,
                codigo_ibge: formState.codigo_ibge || null,
                codigo_tse: formState.codigo_tse ? Number(formState.codigo_tse) : null,
                regiao_id: formState.regiao_id ? Number(formState.regiao_id) : null
              };

              if (formState.id) {
                await updateMutation.mutateAsync({ id: formState.id, payload });
              } else {
                await createMutation.mutateAsync(payload);
              }

              setFormOpen(false);
            }}
          >
            <div>
              <label className="mb-1 block text-xs font-medium">Nome</label>
              <Input
                value={formState.nome}
                onChange={(event) => setFormState((current) => ({ ...current, nome: event.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium">UF</label>
                <Input
                  value={formState.uf}
                  onChange={(event) => setFormState((current) => ({ ...current, uf: event.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Regiao id</label>
                <Input
                  type="number"
                  value={formState.regiao_id}
                  onChange={(event) => setFormState((current) => ({ ...current, regiao_id: event.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Codigo IBGE</label>
                <Input
                  value={formState.codigo_ibge}
                  onChange={(event) => setFormState((current) => ({ ...current, codigo_ibge: event.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Codigo TSE</label>
                <Input
                  type="number"
                  value={formState.codigo_tse}
                  onChange={(event) => setFormState((current) => ({ ...current, codigo_tse: event.target.value }))}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">Salvar</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteId !== null}
        title="Excluir municipio"
        description="O municipio sera marcado como excluido (soft delete)."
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