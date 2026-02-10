import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import { useConvenios, useDeleteConvenio, useRestoreConvenio } from "@/api/hooks/convenios";
import { useMunicipios } from "@/api/hooks/municipios";
import { useOrgaos } from "@/api/hooks/orgaos";
import { usePartidos } from "@/api/hooks/partidos";
import type { Convenio, ConvenioFilters } from "@/api/types";
import { DatePt } from "@/components/common/DatePt";
import { Money } from "@/components/common/Money";
import { DataTable } from "@/components/data/DataTable";
import { FilterBar } from "@/components/data/FilterBar";
import { Pagination } from "@/components/data/Pagination";
import { TrashFilter, type TrashMode } from "@/components/data/TrashFilter";
import { ConfirmDialog } from "@/components/data/ConfirmDialog";
import { ConvenioFilters as ConvenioFiltersForm } from "@/pages/Convenios/components/ConvenioFilters";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { publishToast } from "@/app/toastBus";

function toNumber(value: string | null) {
  if (!value) {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function toBool(value: string | null) {
  return value === "1";
}

export function ConveniosListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const page = toNumber(searchParams.get("page")) ?? 1;
  const perPage = toNumber(searchParams.get("per_page")) ?? 15;
  const sort = searchParams.get("sort") ?? "codigo";
  const trashMode = (searchParams.get("trash") as TrashMode) || "active";

  const filters = useMemo<ConvenioFilters>(
    () => ({
      municipio_id: toNumber(searchParams.get("municipio_id")),
      regiao_id: toNumber(searchParams.get("regiao_id")),
      orgao_id: toNumber(searchParams.get("orgao_id")),
      plano_interno: searchParams.get("plano_interno") || undefined,
      numero_convenio: searchParams.get("numero_convenio") || undefined,
      com_parcelas_em_aberto: toBool(searchParams.get("com_parcelas_em_aberto")),
      valor_em_aberto_min: toNumber(searchParams.get("valor_em_aberto_min")),
      valor_em_aberto_max: toNumber(searchParams.get("valor_em_aberto_max")),
      partido_id: toNumber(searchParams.get("partido_id")),
      prefeito_primeiro_mandato: toBool(searchParams.get("prefeito_primeiro_mandato")),
      prefeito_segundo_mandato: toBool(searchParams.get("prefeito_segundo_mandato"))
    }),
    [searchParams]
  );

  const convenios = useConvenios(filters, {
    page,
    per_page: perPage,
    sort,
    trashMode
  });

  const municipios = useMunicipios({ per_page: 200 });
  const orgaos = useOrgaos({ per_page: 200 });
  const partidos = usePartidos({ per_page: 200 });

  const deleteMutation = useDeleteConvenio();
  const restoreMutation = useRestoreConvenio();

  function setParam(key: string, value: string | number | undefined) {
    const next = new URLSearchParams(searchParams);
    if (value === undefined || value === "") {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    setSearchParams(next, { replace: true });
  }

  const columns: ColumnDef<Convenio>[] = [
    {
      id: "codigo",
      accessorKey: "codigo",
      header: "Codigo"
    },
    {
      id: "numero_convenio",
      accessorKey: "numero_convenio",
      header: "Numero"
    },
    {
      id: "orgao_sigla",
      header: "Orgao",
      cell: ({ row }) => row.original.orgao?.sigla || row.original.orgao?.nome || "-"
    },
    {
      id: "municipio_nome",
      header: "Municipio",
      cell: ({ row }) => row.original.municipio_beneficiario?.nome || "-"
    },
    {
      id: "plano_interno",
      accessorKey: "plano_interno",
      header: "PI"
    },
    {
      id: "data_inicio",
      header: "Inicio",
      cell: ({ row }) => <DatePt value={row.original.data_inicio} />
    },
    {
      id: "data_fim",
      header: "Fim",
      cell: ({ row }) => <DatePt value={row.original.data_fim} />
    },
    {
      id: "parcelas_em_aberto",
      header: "Parcelas abertas",
      cell: ({ row }) => row.original.parcelas_agg?.parcelas_em_aberto ?? 0
    },
    {
      id: "valor_em_aberto_total",
      header: "Valor aberto",
      cell: ({ row }) => <Money value={row.original.parcelas_agg?.valor_em_aberto_total ?? 0} />
    },
    {
      id: "acoes",
      header: "",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => navigate(`/convenios/${row.original.id}`)}>Ver</DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate(`/convenios/${row.original.id}/editar`)}>Editar</DropdownMenuItem>
            {row.original.deleted_at ? (
              <DropdownMenuItem
                onClick={async () => {
                  try {
                    await restoreMutation.mutateAsync(row.original.id);
                  } catch {
                    publishToast({
                      title: "Restore indisponivel",
                      description: "TODO backend: implementar endpoint de restauracao para convenios.",
                      variant: "error"
                    });
                  }
                }}
              >
                Restaurar
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={() => setConfirmDeleteId(row.original.id)}>Excluir</DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
  ];

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Convenios</h3>
        <Button asChild>
          <Link to="/convenios/novo">Novo convenio</Link>
        </Button>
      </div>

      <FilterBar>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <TrashFilter
            value={trashMode}
            onChange={(next) => {
              setParam("trash", next);
              setParam("page", 1);
            }}
          />
        </div>
        <ConvenioFiltersForm
          value={filters}
          municipios={municipios.data?.items ?? []}
          orgaos={orgaos.data?.items ?? []}
          partidos={partidos.data?.items ?? []}
          onChange={(next) => {
            Object.entries(next).forEach(([key, value]) => {
              if (typeof value === "boolean") {
                setParam(key, value ? 1 : undefined);
              } else {
                setParam(key, value as string | number | undefined);
              }
            });
            setParam("page", 1);
          }}
          onReset={() => {
            const next = new URLSearchParams(searchParams);
            [
              "municipio_id",
              "regiao_id",
              "orgao_id",
              "plano_interno",
              "numero_convenio",
              "com_parcelas_em_aberto",
              "valor_em_aberto_min",
              "valor_em_aberto_max",
              "partido_id",
              "prefeito_primeiro_mandato",
              "prefeito_segundo_mandato"
            ].forEach((key) => next.delete(key));
            next.set("page", "1");
            setSearchParams(next, { replace: true });
          }}
        />
      </FilterBar>

      <DataTable
        columns={columns}
        data={convenios.data?.items ?? []}
        sort={sort}
        onSortChange={(nextSort) => {
          setParam("sort", nextSort);
          setParam("page", 1);
        }}
      />

      <Pagination
        pagination={
          convenios.data?.pagination ?? {
            currentPage: 1,
            perPage,
            total: 0,
            totalPages: 1
          }
        }
        onPageChange={(nextPage) => setParam("page", nextPage)}
        onPerPageChange={(nextPerPage) => {
          setParam("per_page", nextPerPage);
          setParam("page", 1);
        }}
      />

      <ConfirmDialog
        open={confirmDeleteId !== null}
        title="Excluir convenio"
        description="O registro sera marcado com soft delete."
        confirmLabel="Excluir"
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={async () => {
          if (confirmDeleteId) {
            await deleteMutation.mutateAsync(confirmDeleteId);
            setConfirmDeleteId(null);
          }
        }}
      />
    </section>
  );
}