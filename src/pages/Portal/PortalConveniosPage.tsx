import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Download, Printer, Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useConvenioLookups, useConvenios } from "@/api/hooks/convenios";
import type { Convenio, ConvenioFilters } from "@/api/types";
import { Money } from "@/components/common/Money";
import { DataTable } from "@/components/data/DataTable";
import { Pagination } from "@/components/data/Pagination";
import { ActionBar } from "@/components/patterns/ActionBar";
import { AttachmentButton } from "@/components/patterns/AttachmentButton";
import { DetailSection } from "@/components/patterns/DetailSection";
import { InstitutionHeader } from "@/components/patterns/InstitutionHeader";
import { StatusBadge } from "@/components/patterns/StatusBadge";
import { SummaryPill } from "@/components/patterns/SummaryPill";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/select";

const FILTER_KEYS = ["q", "municipio_id", "orgao_id", "situacao_financeira"] as const;

function toNumber(value: string | null) {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function readFilters(params: URLSearchParams): ConvenioFilters {
  return {
    q: params.get("q") || undefined,
    municipio_id: toNumber(params.get("municipio_id")),
    orgao_id: toNumber(params.get("orgao_id")),
    situacao_financeira: (params.get("situacao_financeira") as "EM_ABERTO" | "QUITADO" | null) || undefined
  };
}

function writeFilters(params: URLSearchParams, filters: ConvenioFilters) {
  FILTER_KEYS.forEach((key) => params.delete(key));

  if (filters.q) params.set("q", filters.q);
  if (filters.municipio_id) params.set("municipio_id", String(filters.municipio_id));
  if (filters.orgao_id) params.set("orgao_id", String(filters.orgao_id));
  if (filters.situacao_financeira) params.set("situacao_financeira", filters.situacao_financeira);
}

function getConvenioStatus(convenio: Convenio) {
  const parcelasEmAberto = convenio.parcelas_agg?.parcelas_em_aberto ?? 0;

  if (parcelasEmAberto > 0) {
    return { label: "Em aberto", tone: "warning" as const };
  }

  if ((convenio.parcelas_agg?.parcelas_total ?? 0) > 0) {
    return { label: "Quitado", tone: "success" as const };
  }

  return { label: "Sem parcelas", tone: "neutral" as const };
}

function getValorDoOrgao(convenio: Convenio) {
  return (
    convenio.valor_total_calculado ??
    convenio.valor_total_informado ??
    convenio.valor_orgao ??
    convenio.parcelas_agg?.valor_previsto_total ??
    0
  );
}

function buildCsv(rows: Convenio[]) {
  const header = [
    "numero_convenio",
    "municipio",
    "orgao",
    "situacao",
    "vigencia_inicio",
    "vigencia_fim",
    "valor_total",
    "valor_em_aberto"
  ];

  const escapeCell = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;

  const lines = rows.map((row) => {
    const status = getConvenioStatus(row);
    return [
      row.numero_convenio || "",
      row.municipio?.nome || "",
      row.orgao?.sigla || row.orgao?.nome || "",
      status.label,
      row.data_inicio || "",
      row.data_fim || "",
      getValorDoOrgao(row),
      row.parcelas_agg?.valor_em_aberto_total ?? 0
    ]
      .map(escapeCell)
      .join(";");
  });

  return [header.join(";"), ...lines].join("\n");
}

export function PortalConveniosPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = toNumber(searchParams.get("page")) ?? 1;
  const perPage = toNumber(searchParams.get("per_page")) ?? 15;
  const selectedConvenioId = toNumber(searchParams.get("convenio_id"));
  const appliedFilters = useMemo(() => readFilters(searchParams), [searchParams]);
  const [draftFilters, setDraftFilters] = useState<ConvenioFilters>(appliedFilters);

  useEffect(() => {
    setDraftFilters(appliedFilters);
  }, [appliedFilters]);

  const convenios = useConvenios(
    {
      ...appliedFilters,
      orderBy: "updated_at",
      direction: "desc"
    },
    {
      page,
      per_page: perPage
    }
  );
  const lookups = useConvenioLookups(undefined, 300);

  const selectedConvenio =
    convenios.data?.items.find((item) => item.id === selectedConvenioId) ?? convenios.data?.items[0] ?? null;

  const columns: ColumnDef<Convenio>[] = [
    {
      id: "numero",
      header: "Convênio",
      cell: ({ row }) => (
        <button
          className="text-left font-semibold text-link hover:text-link-hover"
          onClick={() => {
            const next = new URLSearchParams(searchParams);
            next.set("convenio_id", String(row.original.id));
            setSearchParams(next, { replace: true });
          }}
          type="button"
        >
          {row.original.numero_convenio || "Convênio sem número"}
        </button>
      )
    },
    {
      id: "municipio",
      header: "Município",
      cell: ({ row }) => row.original.municipio?.nome || "-"
    },
    {
      id: "orgao",
      header: "Órgão",
      cell: ({ row }) => row.original.orgao?.sigla || row.original.orgao?.nome || "-"
    },
    {
      id: "vigencia",
      header: "Vigência",
      cell: ({ row }) =>
        row.original.data_inicio || row.original.data_fim
          ? `${row.original.data_inicio || "-"} a ${row.original.data_fim || "-"}`
          : "Não informada"
    },
    {
      id: "situacao",
      header: "Situação",
      cell: ({ row }) => {
        const status = getConvenioStatus(row.original);
        return <StatusBadge tone={status.tone}>{status.label}</StatusBadge>;
      }
    },
            {
      id: "financeiro",
      header: "Financeiro",
      cell: ({ row }) => (
        <div className="space-y-1">
          <p className="font-semibold">
            <Money value={getValorDoOrgao(row.original)} />
          </p>
          <p className="text-xs text-muted-foreground">
            Em aberto: <Money value={row.original.parcelas_agg?.valor_em_aberto_total ?? 0} />
          </p>
        </div>
      )
    },
    {
      id: "acao",
      header: "",
      cell: ({ row }) => (
        <Button
          onClick={() => {
            const next = new URLSearchParams(searchParams);
            next.set("convenio_id", String(row.original.id));
            setSearchParams(next, { replace: true });
          }}
          size="sm"
          variant="outline"
        >
          Detalhar
        </Button>
      )
    }
  ];

  function applyFilters() {
    const next = new URLSearchParams(searchParams);
    writeFilters(next, draftFilters);
    next.set("page", "1");
    setSearchParams(next, { replace: true });
  }

  function clearFilters() {
    const next = new URLSearchParams(searchParams);
    FILTER_KEYS.forEach((key) => next.delete(key));
    next.set("page", "1");
    next.delete("convenio_id");
    setSearchParams(next, { replace: true });
  }

  function exportCurrentPage() {
    const content = buildCsv(convenios.data?.items ?? []);
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "seplad-convenios.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="space-y-4">
      <InstitutionHeader
        actions={
          <>
            <AttachmentButton icon={<Download className="h-4 w-4" />} onClick={exportCurrentPage}>
              Exportar CSV
            </AttachmentButton>
            <AttachmentButton icon={<Printer className="h-4 w-4" />} onClick={() => window.print()}>
              Imprimir
            </AttachmentButton>
          </>
        }
        description="Consulta pública com leitura institucional, filtros objetivos e tabela como elemento central para apoio à navegação e exportação."
        eyebrow="Consulta pública"
        title="Seplad Convênios"
      >
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,220px))]">
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Busca textual
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
              <Input
                className="pl-10"
                onChange={(event) => setDraftFilters((current) => ({ ...current, q: event.target.value || undefined }))}
                placeholder="Número, município, órgão ou objeto"
                value={draftFilters.q ?? ""}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Município
            </label>
            <NativeSelect
              onChange={(event) =>
                setDraftFilters((current) => ({
                  ...current,
                  municipio_id: event.target.value ? Number(event.target.value) : undefined
                }))
              }
              value={draftFilters.municipio_id ?? ""}
            >
              <option value="">Todos</option>
              {(lookups.data?.municipios ?? []).map((municipio) => (
                <option key={municipio.id} value={municipio.id}>
                  {municipio.nome}
                </option>
              ))}
            </NativeSelect>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Órgão
            </label>
            <NativeSelect
              onChange={(event) =>
                setDraftFilters((current) => ({
                  ...current,
                  orgao_id: event.target.value ? Number(event.target.value) : undefined
                }))
              }
              value={draftFilters.orgao_id ?? ""}
            >
              <option value="">Todos</option>
              {(lookups.data?.orgaos ?? []).map((orgao) => (
                <option key={orgao.id} value={orgao.id}>
                  {orgao.sigla || orgao.nome || `Órgão ${orgao.id}`}
                </option>
              ))}
            </NativeSelect>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Situação
            </label>
            <NativeSelect
              onChange={(event) =>
                setDraftFilters((current) => ({
                  ...current,
                  situacao_financeira: (event.target.value as "EM_ABERTO" | "QUITADO" | "") || undefined
                }))
              }
              value={draftFilters.situacao_financeira ?? ""}
            >
              <option value="">Todos</option>
              <option value="EM_ABERTO">Vigentes</option>
              <option value="QUITADO">Encerrados</option>
            </NativeSelect>
          </div>
        </div>

        <ActionBar className="mt-4">
          <Button onClick={applyFilters}>Filtrar</Button>
          <Button onClick={clearFilters} variant="outline">
            Limpar
          </Button>
          <SummaryPill
            label="Resultados"
            tone="info"
            value={convenios.isLoading ? "..." : convenios.data?.pagination.total ?? 0}
          />
        </ActionBar>
      </InstitutionHeader>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_360px]">
        <DetailSection
          description="Listagem central do portal, com leitura estável, exportação do recorte atual e rolagem horizontal quando necessário."
          title="Relação de convênios"
        >
          <DataTable columns={columns} data={convenios.data?.items ?? []} />
          <Pagination
            onPageChange={(nextPage) => {
              const next = new URLSearchParams(searchParams);
              next.set("page", String(nextPage));
              setSearchParams(next, { replace: true });
            }}
            onPerPageChange={(nextPerPage) => {
              const next = new URLSearchParams(searchParams);
              next.set("per_page", String(nextPerPage));
              next.set("page", "1");
              setSearchParams(next, { replace: true });
            }}
            pagination={
              convenios.data?.pagination ?? {
                currentPage: 1,
                perPage,
                total: 0,
                totalPages: 1
              }
            }
          />
        </DetailSection>

        <DetailSection
          description="Painel de apoio para leitura rápida das informações principais do convênio selecionado."
          title="Detalhamento"
        >
          {selectedConvenio ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-lg font-semibold text-foreground">
                    {selectedConvenio.numero_convenio || "Convênio sem número"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {selectedConvenio.convenente_nome || "Convenente não informado"}
                  </p>
                </div>
                <StatusBadge tone={getConvenioStatus(selectedConvenio).tone}>
                  {getConvenioStatus(selectedConvenio).label}
                </StatusBadge>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-md border border-border bg-muted/55 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Município
                  </p>
                  <p className="mt-2 text-sm font-medium text-foreground">
                    {selectedConvenio.municipio?.nome || "-"}
                  </p>
                </div>
                <div className="rounded-md border border-border bg-muted/55 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Órgão
                  </p>
                  <p className="mt-2 text-sm font-medium text-foreground">
                    {selectedConvenio.orgao?.sigla || selectedConvenio.orgao?.nome || "-"}
                  </p>
                </div>
                <div className="rounded-md border border-border bg-muted/55 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Vigência
                  </p>
                  <p className="mt-2 text-sm font-medium text-foreground">
                    {selectedConvenio.data_inicio || "-"} a {selectedConvenio.data_fim || "-"}
                  </p>
                </div>
                <div className="rounded-md border border-border bg-muted/55 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Valor total
                  </p>
                  <p className="mt-2 text-sm font-medium text-foreground">
                    <Money value={getValorDoOrgao(selectedConvenio)} />
                  </p>
                </div>
              </div>

              <div className="rounded-md border border-border bg-card p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Objeto</p>
                <p className="mt-2 text-sm leading-6 text-foreground">
                  {selectedConvenio.objeto || "Sem objeto detalhado cadastrado."}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Nenhum convênio disponível para detalhamento neste recorte.</p>
          )}
        </DetailSection>
      </div>
    </section>
  );
}
