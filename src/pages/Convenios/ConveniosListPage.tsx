import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  FilePlus2,
  Handshake,
  RefreshCcw,
  Search
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { publishToast } from "@/app/toastBus";
import {
  downloadConvenioPdf,
  useConvenioDetail,
  useConvenioLookups,
  useConvenios,
  useDeleteConvenio
} from "@/api/hooks/convenios";
import type { Convenio, ConvenioFilters, Parcela } from "@/api/types";
import { AppLink } from "@/components/AppLink";
import { DatePt } from "@/components/common/DatePt";
import { Money } from "@/components/common/Money";
import { Pagination } from "@/components/data/Pagination";
import { EmptyState } from "@/components/patterns/EmptyState";
import { ErrorState } from "@/components/patterns/ErrorState";
import { FilterPanel } from "@/components/patterns/FilterPanel";
import { LoadingState } from "@/components/patterns/LoadingState";
import { PageHeroHeader } from "@/components/patterns/PageHeroHeader";
import { SectionCard } from "@/components/patterns/SectionCard";
import { StatusBadge, type StatusTone } from "@/components/patterns/StatusBadge";
import { SummaryPill } from "@/components/patterns/SummaryPill";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/select";
import { Table, Td, Th } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConvenioActionsMenu } from "@/pages/Convenios/components/ConvenioActionsMenu";
import { cn } from "@/utils/cn";

const FILTER_KEYS = [
  "q",
  "municipio_id",
  "orgao_id",
  "situacao_financeira",
  "vigencia_de",
  "vigencia_ate",
  "data_pagamento_de",
  "data_pagamento_ate",
  "pi_codigo",
  "pi",
  "numero_convenio",
  "valor_total_min",
  "valor_total_max",
  "valor_em_aberto_min",
  "valor_em_aberto_max"
] as const;

const FILTER_LABEL_CLASS = "text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground";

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
    situacao_financeira: (params.get("situacao_financeira") as "EM_ABERTO" | "QUITADO" | null) || undefined,
    vigencia_de: params.get("vigencia_de") || undefined,
    vigencia_ate: params.get("vigencia_ate") || undefined,
    data_pagamento_de: params.get("data_pagamento_de") || undefined,
    data_pagamento_ate: params.get("data_pagamento_ate") || undefined,
    pi_codigo: params.get("pi_codigo") || undefined,
    pi: params
      .get("pi")
      ?.split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    numero_convenio: params.get("numero_convenio") || undefined,
    valor_total_min: toNumber(params.get("valor_total_min")),
    valor_total_max: toNumber(params.get("valor_total_max")),
    valor_em_aberto_min: toNumber(params.get("valor_em_aberto_min")),
    valor_em_aberto_max: toNumber(params.get("valor_em_aberto_max"))
  };
}

function writeFilters(params: URLSearchParams, filters: ConvenioFilters) {
  FILTER_KEYS.forEach((key) => params.delete(key));

  if (filters.q) params.set("q", filters.q);
  if (filters.municipio_id) params.set("municipio_id", String(filters.municipio_id));
  if (filters.orgao_id) params.set("orgao_id", String(filters.orgao_id));
  if (filters.situacao_financeira) params.set("situacao_financeira", filters.situacao_financeira);
  if (filters.vigencia_de) params.set("vigencia_de", filters.vigencia_de);
  if (filters.vigencia_ate) params.set("vigencia_ate", filters.vigencia_ate);
  if (filters.data_pagamento_de) params.set("data_pagamento_de", filters.data_pagamento_de);
  if (filters.data_pagamento_ate) params.set("data_pagamento_ate", filters.data_pagamento_ate);
  if (filters.pi_codigo) params.set("pi_codigo", filters.pi_codigo);
  if (filters.pi && filters.pi.length) params.set("pi", filters.pi.join(","));
  if (filters.numero_convenio) params.set("numero_convenio", filters.numero_convenio);
  if (filters.valor_total_min !== undefined) params.set("valor_total_min", String(filters.valor_total_min));
  if (filters.valor_total_max !== undefined) params.set("valor_total_max", String(filters.valor_total_max));
  if (filters.valor_em_aberto_min !== undefined) params.set("valor_em_aberto_min", String(filters.valor_em_aberto_min));
  if (filters.valor_em_aberto_max !== undefined) params.set("valor_em_aberto_max", String(filters.valor_em_aberto_max));
}

function statusLabel(status: string | null | undefined) {
  if (status === "PAGA") return "Paga";
  if (status === "CANCELADA") return "Cancelada";
  return "Em aberto";
}

function getConvenioStatus(convenio: Convenio): { label: string; tone: StatusTone } {
  const parcelasEmAberto = convenio.parcelas_agg?.parcelas_em_aberto ?? 0;

  if (parcelasEmAberto > 0) {
    return { label: "Em aberto", tone: "warning" };
  }

  if ((convenio.parcelas_agg?.parcelas_total ?? 0) > 0) {
    return { label: "Quitado", tone: "success" };
  }

  return { label: "Sem parcelas", tone: "neutral" };
}

function getParcelaStatusTone(parcela: Parcela): StatusTone {
  if (parcela.situacao === "CANCELADA") return "danger";
  if (parcela.situacao_financeira === "PAGA") return "success";
  return "warning";
}

function getValorGlobal(convenio: Convenio) {
  return (
    convenio.valor_total_calculado ??
    convenio.valor_total_informado ??
    convenio.parcelas_agg?.valor_previsto_total ??
    0
  );
}

function getOrderLabel(orderBy: string) {
  const labels: Record<string, string> = {
    numero_convenio: "Número",
    municipio_nome: "Município",
    orgao_sigla: "Órgão",
    valor_em_aberto: "Financeiro",
    updated_at: "Atualização"
  };

  return labels[orderBy] ?? "Atualização";
}

function SortHeaderButton({
  label,
  field,
  orderBy,
  direction,
  onToggle
}: {
  label: string;
  field: string;
  orderBy: string;
  direction: "asc" | "desc";
  onToggle: (field: string) => void;
}) {
  const isActive = orderBy === field;

  return (
    <button
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md text-left transition hover:text-foreground",
        isActive && "text-foreground"
      )}
      onClick={() => onToggle(field)}
      type="button"
    >
      <span>{label}</span>
      <ArrowUpDown className={cn("h-3.5 w-3.5", isActive ? "opacity-100" : "opacity-45")} />
      {isActive ? <span className="text-[10px] uppercase tracking-[0.12em]">{direction}</span> : null}
    </button>
  );
}

export function ConveniosListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [downloadingPdfId, setDownloadingPdfId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const page = toNumber(searchParams.get("page")) ?? 1;
  const perPage = toNumber(searchParams.get("per_page")) ?? 15;
  const orderBy = searchParams.get("orderBy") ?? "updated_at";
  const direction = (searchParams.get("direction") as "asc" | "desc") ?? "desc";
  const selectedConvenioId = toNumber(searchParams.get("convenio_id"));
  const parcelasPage = toNumber(searchParams.get("parcelas_page")) ?? 1;
  const parcelaSituacao = searchParams.get("parcela_situacao") || undefined;

  const appliedFilters = useMemo(() => readFilters(searchParams), [searchParams]);
  const [draftFilters, setDraftFilters] = useState<ConvenioFilters>(appliedFilters);

  useEffect(() => setDraftFilters(appliedFilters), [appliedFilters]);

  const convenios = useConvenios(
    {
      ...appliedFilters,
      orderBy,
      direction
    },
    {
      page,
      per_page: perPage
    }
  );

  const lookups = useConvenioLookups(undefined, 300);
  const deleteConvenio = useDeleteConvenio();
  const convenioDetail = useConvenioDetail(selectedConvenioId, {
    parcelas_page: parcelasPage,
    parcelas_per_page: 8,
    parcela_situacao: parcelaSituacao
  });

  function setParam(key: string, value: string | number | undefined) {
    const next = new URLSearchParams(searchParams);
    if (value === undefined || value === "") {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    setSearchParams(next, { replace: true });
  }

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
    setSearchParams(next, { replace: true });
  }

  function removeFilter(key: (typeof FILTER_KEYS)[number]) {
    const next = new URLSearchParams(searchParams);
    next.delete(key);
    next.set("page", "1");
    setSearchParams(next, { replace: true });
  }

  function toggleSort(nextOrderBy: string) {
    if (orderBy === nextOrderBy) {
      setParam("direction", direction === "asc" ? "desc" : "asc");
      return;
    }

    setParam("orderBy", nextOrderBy);
    setParam("direction", "asc");
  }

  function selectConvenio(convenio: Convenio) {
    const next = new URLSearchParams(searchParams);
    next.set("convenio_id", String(convenio.id));
    next.set("parcelas_page", "1");
    setSearchParams(next, { replace: true });
  }

  function getSafeNumber(convenio: Convenio) {
    return (convenio.numero_convenio || `convenio-${convenio.id}`).replace(/[^0-9a-zA-Z-]+/g, "-");
  }

  async function handleDownloadPdf(convenio: Convenio) {
    setDownloadingPdfId(convenio.id);

    try {
      await downloadConvenioPdf(convenio.id, `convenio-${getSafeNumber(convenio)}.pdf`);
      publishToast({
        title: "PDF gerado",
        description: "O arquivo do convênio foi baixado com sucesso.",
        variant: "success"
      });
    } catch (error) {
      const message =
        error && typeof error === "object" && "message" in error ? String(error.message) : "Falha ao gerar o PDF do convênio.";
      publishToast({ title: "PDF indisponível", description: message, variant: "error" });
    } finally {
      setDownloadingPdfId(null);
    }
  }

  async function handleDeleteConvenio(convenio: Convenio) {
    const confirmed = window.confirm(
      `Deseja excluir o convênio ${convenio.numero_convenio || convenio.id}? Esta ação move o registro para a lixeira.`
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(convenio.id);

    try {
      await deleteConvenio.mutateAsync(convenio.id);
      publishToast({
        title: "Convênio excluído",
        description: "O convênio foi movido para a lixeira.",
        variant: "success"
      });

      const next = new URLSearchParams(searchParams);
      if (selectedConvenioId === convenio.id) {
        next.delete("convenio_id");
        next.delete("parcelas_page");
        setSearchParams(next, { replace: true });
      }

      void convenios.refetch();
    } catch (error) {
      const message =
        error && typeof error === "object" && "message" in error ? String(error.message) : "Falha ao excluir o convênio.";
      publishToast({ title: "Exclusão indisponível", description: message, variant: "error" });
    } finally {
      setDeletingId(null);
    }
  }

  const chips = [
    appliedFilters.q ? { key: "q" as const, label: `Busca: ${appliedFilters.q}` } : null,
    appliedFilters.municipio_id
      ? {
          key: "municipio_id" as const,
          label: `Município: ${lookups.data?.municipios.find((item) => item.id === appliedFilters.municipio_id)?.nome ?? appliedFilters.municipio_id}`
        }
      : null,
    appliedFilters.orgao_id
      ? {
          key: "orgao_id" as const,
          label: `Órgão: ${lookups.data?.orgaos.find((item) => item.id === appliedFilters.orgao_id)?.sigla ?? appliedFilters.orgao_id}`
        }
      : null,
    appliedFilters.situacao_financeira
      ? {
          key: "situacao_financeira" as const,
          label: `Financeiro: ${appliedFilters.situacao_financeira === "EM_ABERTO" ? "Em aberto" : "Quitado"}`
        }
      : null,
    appliedFilters.vigencia_de ? { key: "vigencia_de" as const, label: `Vigência de: ${appliedFilters.vigencia_de}` } : null,
    appliedFilters.vigencia_ate ? { key: "vigencia_ate" as const, label: `Vigência até: ${appliedFilters.vigencia_ate}` } : null,
    appliedFilters.data_pagamento_de
      ? { key: "data_pagamento_de" as const, label: `Pagamento de: ${appliedFilters.data_pagamento_de}` }
      : null,
    appliedFilters.data_pagamento_ate
      ? { key: "data_pagamento_ate" as const, label: `Pagamento até: ${appliedFilters.data_pagamento_ate}` }
      : null,
    appliedFilters.pi_codigo ? { key: "pi_codigo" as const, label: `PI: ${appliedFilters.pi_codigo}` } : null,
    appliedFilters.numero_convenio ? { key: "numero_convenio" as const, label: `Número: ${appliedFilters.numero_convenio}` } : null,
    appliedFilters.valor_total_min !== undefined
      ? { key: "valor_total_min" as const, label: `Valor total mín: ${appliedFilters.valor_total_min}` }
      : null,
    appliedFilters.valor_total_max !== undefined
      ? { key: "valor_total_max" as const, label: `Valor total máx: ${appliedFilters.valor_total_max}` }
      : null,
    appliedFilters.valor_em_aberto_min !== undefined
      ? { key: "valor_em_aberto_min" as const, label: `Aberto mín: ${appliedFilters.valor_em_aberto_min}` }
      : null,
    appliedFilters.valor_em_aberto_max !== undefined
      ? { key: "valor_em_aberto_max" as const, label: `Aberto máx: ${appliedFilters.valor_em_aberto_max}` }
      : null
  ].filter(Boolean) as Array<{ key: (typeof FILTER_KEYS)[number]; label: string }>;

  const totalResultados = convenios.data?.pagination.total ?? 0;
  const currentPage = convenios.data?.pagination.currentPage ?? page;
  const totalPages = convenios.data?.pagination.totalPages ?? 1;
  const detalheStatus = convenioDetail.data ? getConvenioStatus(convenioDetail.data.convenio) : null;
  const municipioOptions = [
    { value: "", label: "Todos" },
    ...(lookups.data?.municipios ?? []).map((municipio) => ({
      value: String(municipio.id),
      label: municipio.nome,
      keywords: municipio.uf || ""
    }))
  ];
  const orgaoOptions = [
    { value: "", label: "Todos" },
    ...(lookups.data?.orgaos ?? []).map((orgao) => ({
      value: String(orgao.id),
      label: orgao.sigla || orgao.nome || `Órgão ${orgao.id}`,
      keywords: orgao.nome || ""
    }))
  ];
  const situacaoOptions = [
    { value: "", label: "Todas" },
    { value: "EM_ABERTO", label: "Com parcelas em aberto" },
    { value: "QUITADO", label: "Sem parcelas em aberto" }
  ];

  return (
    <section className="space-y-6">
      <PageHeroHeader
        actions={
          <>
            <Button
              size="lg"
              variant="outline"
              onClick={() => {
                void convenios.refetch();
                if (selectedConvenioId) void convenioDetail.refetch();
              }}
            >
              <RefreshCcw className="h-4 w-4" />
              Atualizar
            </Button>
            <Button asChild size="lg">
              <AppLink to="/convenios/novo">
                <FilePlus2 className="h-4 w-4" />
                Novo convênio
              </AppLink>
            </Button>
          </>
        }
        description="Consulte a carteira de convênios, aplique filtros avançados e acompanhe o financeiro mantendo paginação, seleção e URL sincronizadas."
        eyebrow="PAINEL ADMINISTRATIVO"
        icon={<Handshake className="h-4 w-4" />}
        title="Convênios"
      >
        <SummaryPill label="Encontrados" tone="info" value={convenios.isLoading ? "..." : totalResultados} />
        <SummaryPill label="Filtros ativos" tone={chips.length > 0 ? "primary" : "neutral"} value={chips.length} />
        <SummaryPill label="Ordenação" tone="success" value={`${getOrderLabel(orderBy)} · ${direction}`} />
      </PageHeroHeader>

      <FilterPanel
        actions={
          <Button size="sm" variant="ghost" onClick={() => setFiltersOpen((current) => !current)}>
            {filtersOpen ? (
              <>
                Recolher
                <ChevronUp className="h-4 w-4" />
              </>
            ) : (
              <>
                Expandir
                <ChevronDown className="h-4 w-4" />
              </>
            )}
          </Button>
        }
        description="Combine busca textual, recorte territorial, vigência e faixas financeiras sem perder a navegação por URL."
        title="Filtrar convênios"
      >
        {filtersOpen ? (
          <>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="space-y-1.5 md:col-span-2">
                <label className={FILTER_LABEL_CLASS}>Busca geral</label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    className="pl-10"
                    onChange={(event) =>
                      setDraftFilters((current) => ({
                        ...current,
                        q: event.target.value || undefined
                      }))
                    }
                    placeholder="Número, objeto, município, órgão ou plano interno"
                    value={draftFilters.q ?? ""}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className={FILTER_LABEL_CLASS}>Número do convênio</label>
                <Input
                  onChange={(event) =>
                    setDraftFilters((current) => ({
                      ...current,
                      numero_convenio: event.target.value || undefined
                    }))
                  }
                  value={draftFilters.numero_convenio ?? ""}
                />
              </div>

              <div className="space-y-1.5">
                <label className={FILTER_LABEL_CLASS}>PI (código)</label>
                <Input
                  onChange={(event) =>
                    setDraftFilters((current) => ({
                      ...current,
                      pi_codigo: event.target.value || undefined
                    }))
                  }
                  value={draftFilters.pi_codigo ?? ""}
                />
              </div>

              <div className="space-y-1.5">
                <label className={FILTER_LABEL_CLASS}>Município</label>
                <SearchableSelect
                  emptyMessage="Nenhum município encontrado."
                  onValueChange={(nextValue) =>
                    setDraftFilters((current) => ({
                      ...current,
                      municipio_id: nextValue ? Number(nextValue) : undefined
                    }))
                  }
                  options={municipioOptions}
                  searchPlaceholder="Pesquisar município"
                  title="Selecionar município"
                  value={draftFilters.municipio_id ? String(draftFilters.municipio_id) : ""}
                />
              </div>

              <div className="space-y-1.5">
                <label className={FILTER_LABEL_CLASS}>Órgão</label>
                <SearchableSelect
                  emptyMessage="Nenhum órgão encontrado."
                  onValueChange={(nextValue) =>
                    setDraftFilters((current) => ({
                      ...current,
                      orgao_id: nextValue ? Number(nextValue) : undefined
                    }))
                  }
                  options={orgaoOptions}
                  searchPlaceholder="Pesquisar órgão"
                  title="Selecionar órgão"
                  value={draftFilters.orgao_id ? String(draftFilters.orgao_id) : ""}
                />
              </div>

              <div className="space-y-1.5">
                <label className={FILTER_LABEL_CLASS}>Situação financeira</label>
                <SearchableSelect
                  onValueChange={(nextValue) =>
                    setDraftFilters((current) => ({
                      ...current,
                      situacao_financeira: (nextValue as "EM_ABERTO" | "QUITADO" | "") || undefined
                    }))
                  }
                  options={situacaoOptions}
                  searchPlaceholder="Pesquisar situação"
                  title="Selecionar situação financeira"
                  value={draftFilters.situacao_financeira ?? ""}
                />
              </div>

              <div className="space-y-1.5">
                <label className={FILTER_LABEL_CLASS}>Vigência de</label>
                <Input
                  onChange={(event) =>
                    setDraftFilters((current) => ({
                      ...current,
                      vigencia_de: event.target.value || undefined
                    }))
                  }
                  type="date"
                  value={draftFilters.vigencia_de ?? ""}
                />
              </div>

              <div className="space-y-1.5">
                <label className={FILTER_LABEL_CLASS}>Vigência até</label>
                <Input
                  onChange={(event) =>
                    setDraftFilters((current) => ({
                      ...current,
                      vigencia_ate: event.target.value || undefined
                    }))
                  }
                  type="date"
                  value={draftFilters.vigencia_ate ?? ""}
                />
              </div>

              <div className="space-y-1.5">
                <label className={FILTER_LABEL_CLASS}>Pagamento de</label>
                <Input
                  onChange={(event) =>
                    setDraftFilters((current) => ({
                      ...current,
                      data_pagamento_de: event.target.value || undefined
                    }))
                  }
                  type="date"
                  value={draftFilters.data_pagamento_de ?? ""}
                />
              </div>

              <div className="space-y-1.5">
                <label className={FILTER_LABEL_CLASS}>Pagamento até</label>
                <Input
                  onChange={(event) =>
                    setDraftFilters((current) => ({
                      ...current,
                      data_pagamento_ate: event.target.value || undefined
                    }))
                  }
                  type="date"
                  value={draftFilters.data_pagamento_ate ?? ""}
                />
              </div>

              <div className="space-y-1.5">
                <label className={FILTER_LABEL_CLASS}>Valor total mínimo</label>
                <Input
                  min={0}
                  onChange={(event) =>
                    setDraftFilters((current) => ({
                      ...current,
                      valor_total_min: event.target.value ? Number(event.target.value) : undefined
                    }))
                  }
                  type="number"
                  value={draftFilters.valor_total_min ?? ""}
                />
              </div>

              <div className="space-y-1.5">
                <label className={FILTER_LABEL_CLASS}>Valor total máximo</label>
                <Input
                  min={0}
                  onChange={(event) =>
                    setDraftFilters((current) => ({
                      ...current,
                      valor_total_max: event.target.value ? Number(event.target.value) : undefined
                    }))
                  }
                  type="number"
                  value={draftFilters.valor_total_max ?? ""}
                />
              </div>

              <div className="space-y-1.5">
                <label className={FILTER_LABEL_CLASS}>Valor em aberto mínimo</label>
                <Input
                  min={0}
                  onChange={(event) =>
                    setDraftFilters((current) => ({
                      ...current,
                      valor_em_aberto_min: event.target.value ? Number(event.target.value) : undefined
                    }))
                  }
                  type="number"
                  value={draftFilters.valor_em_aberto_min ?? ""}
                />
              </div>

              <div className="space-y-1.5">
                <label className={FILTER_LABEL_CLASS}>Valor em aberto máximo</label>
                <Input
                  min={0}
                  onChange={(event) =>
                    setDraftFilters((current) => ({
                      ...current,
                      valor_em_aberto_max: event.target.value ? Number(event.target.value) : undefined
                    }))
                  }
                  type="number"
                  value={draftFilters.valor_em_aberto_max ?? ""}
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-border/80 pt-4 lg:flex-row lg:items-center lg:justify-between">
              <p className="text-sm text-muted-foreground">
                Os critérios aplicados permanecem serializados na URL para preservar deep-link, histórico e navegação.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline" onClick={clearFilters}>
                  Limpar
                </Button>
                <Button onClick={applyFilters}>Filtrar</Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <p className="text-sm text-muted-foreground">
              Painel de filtros recolhido. Os parâmetros ativos continuam preservados na URL.
            </p>
            <div className="flex flex-wrap gap-2">
              {chips.length > 0 ? (
                chips.map((chip) => (
                  <SummaryPill key={chip.key} label={chip.label} onRemove={() => removeFilter(chip.key)} />
                ))
              ) : (
                <SummaryPill label="Sem filtros ativos" tone="neutral" />
              )}
            </div>
          </div>
        )}
      </FilterPanel>

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap gap-2">
          <SummaryPill label="Resultados" tone="info" value={convenios.isLoading ? "..." : totalResultados} />
          {chips.map((chip) => (
            <SummaryPill key={chip.key} label={chip.label} onRemove={() => removeFilter(chip.key)} />
          ))}
        </div>
        <SummaryPill label="Página" tone="primary" value={`${currentPage} de ${totalPages}`} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_420px]">
        {convenios.isLoading ? (
          <LoadingState
            description="Aguarde enquanto os convênios são reorganizados com os filtros e a ordenação atuais."
            lines={6}
            title="Lista principal"
          />
        ) : convenios.isError ? (
          <ErrorState
            action={
              <Button size="sm" variant="outline" onClick={() => void convenios.refetch()}>
                Tentar novamente
              </Button>
            }
            description="Não foi possível carregar os convênios com os filtros informados."
            title="Falha ao consultar convênios"
          />
        ) : (
          <SectionCard
            actions={<SummaryPill label="Página atual" value={`${currentPage}/${totalPages}`} />}
            className="h-full"
            contentClassName="space-y-4"
            description="Lista principal com filtros, ordenação e seleção sincronizados em URL."
            title="Resultado da consulta"
          >
            {(convenios.data?.items ?? []).length === 0 ? (
              <EmptyState
                compact
                description="Ajuste os filtros ou limpe o painel para voltar a navegar pela carteira completa."
                title="Nenhum convênio encontrado"
              />
            ) : (
              <>
                <div className="overflow-x-auto rounded-xl border border-border/80">
                  <Table>
                    <thead>
                      <tr>
                        <Th>
                          <SortHeaderButton
                            direction={direction}
                            field="numero_convenio"
                            label="Convênio"
                            onToggle={toggleSort}
                            orderBy={orderBy}
                          />
                        </Th>
                        <Th>Convenente</Th>
                        <Th>Situação</Th>
                        <Th>
                          <SortHeaderButton
                            direction={direction}
                            field="municipio_nome"
                            label="Município / órgão"
                            onToggle={toggleSort}
                            orderBy={orderBy}
                          />
                        </Th>
                        <Th>
                          <SortHeaderButton
                            direction={direction}
                            field="valor_em_aberto"
                            label="Financeiro"
                            onToggle={toggleSort}
                            orderBy={orderBy}
                          />
                        </Th>
                        <Th>
                          <SortHeaderButton
                            direction={direction}
                            field="updated_at"
                            label="Atualização"
                            onToggle={toggleSort}
                            orderBy={orderBy}
                          />
                        </Th>
                        <Th>Ações</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {(convenios.data?.items ?? []).map((convenio) => {
                        const status = getConvenioStatus(convenio);
                        const isSelected = selectedConvenioId === convenio.id;

                        return (
                          <tr
                            key={convenio.id}
                            className={cn(
                              "cursor-pointer transition hover:bg-secondary/35",
                              isSelected && "bg-primary/[0.06]"
                            )}
                            onClick={() => selectConvenio(convenio)}
                          >
                            <Td>
                              <div className="space-y-1">
                                <p className="font-semibold text-primary">
                                  {convenio.numero_convenio || "Convênio sem número"}
                                </p>
                                <p className="max-w-[240px] truncate text-xs text-muted-foreground">
                                  {convenio.objeto ||
                                    convenio.plano_interno ||
                                    convenio.convenente_nome ||
                                    "Sem subtítulo complementar"}
                                </p>
                              </div>
                            </Td>
                            <Td>
                              <div className="space-y-1">
                                <p className="font-medium">
                                  {convenio.convenente_nome || "Convenente não informado"}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  PI: {convenio.plano_interno || "não informado"}
                                </p>
                              </div>
                            </Td>
                            <Td>
                              <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                            </Td>
                            <Td>
                              <div className="space-y-1">
                                <p className="font-medium">{convenio.municipio?.nome || "-"}</p>
                                <p className="text-xs text-muted-foreground">
                                  {convenio.orgao?.sigla || convenio.orgao?.nome || "Órgão não informado"}
                                </p>
                              </div>
                            </Td>
                            <Td>
                              <div className="space-y-1">
                                <p className="font-semibold">
                                  <Money value={getValorGlobal(convenio)} />
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  Em aberto: <Money value={convenio.parcelas_agg?.valor_em_aberto_total ?? 0} />
                                </p>
                              </div>
                            </Td>
                            <Td>
                              <div className="space-y-1">
                                <p className="font-medium">
                                  {convenio.updated_at ? (
                                    <DatePt value={convenio.updated_at} />
                                  ) : (
                                    "Sem atualização"
                                  )}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  Vigência:{" "}
                                  {convenio.data_inicio || convenio.data_fim ? (
                                    <>
                                      <DatePt value={convenio.data_inicio} /> a <DatePt value={convenio.data_fim} />
                                    </>
                                  ) : (
                                    "não informada"
                                  )}
                                </p>
                              </div>
                            </Td>
                            <Td>
                              <div onClick={(event) => event.stopPropagation()}>
                                <ConvenioActionsMenu
                                  convenio={convenio}
                                  deleting={deletingId === convenio.id}
                                  downloadingPdf={downloadingPdfId === convenio.id}
                                  onDelete={(current) => void handleDeleteConvenio(current)}
                                  onDownloadPdf={(current) => void handleDownloadPdf(current)}
                                  onOpenDetail={(current) => selectConvenio(current)}
                                />
                              </div>
                            </Td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                </div>

                <Pagination
                  onPageChange={(nextPage) => setParam("page", nextPage)}
                  onPerPageChange={(nextPerPage) => {
                    setParam("per_page", nextPerPage);
                    setParam("page", 1);
                  }}
                  pagination={convenios.data?.pagination ?? { currentPage: 1, perPage, total: 0, totalPages: 1 }}
                />
              </>
            )}
          </SectionCard>
        )}

        {!selectedConvenioId ? (
          <EmptyState
            action={
              <Button asChild variant="outline">
                <AppLink to="/convenios/novo">Cadastrar convênio</AppLink>
              </Button>
            }
            description="Selecione um convênio na lista para abrir o painel lateral com visão financeira, parcelas e plano interno."
            title="Nenhum convênio selecionado"
          />
        ) : convenioDetail.isLoading ? (
          <LoadingState
            description="Montando a visão detalhada do convênio selecionado."
            lines={5}
            title="Detalhe do convênio"
          />
        ) : convenioDetail.isError ? (
          <ErrorState
            action={
              <Button size="sm" variant="outline" onClick={() => void convenioDetail.refetch()}>
                Tentar novamente
              </Button>
            }
            description="Não foi possível recuperar o convênio selecionado."
            title="Falha ao carregar o detalhe"
          />
        ) : convenioDetail.data ? (
          <SectionCard
            actions={
              detalheStatus ? <StatusBadge tone={detalheStatus.tone}>{detalheStatus.label}</StatusBadge> : null
            }
            className="h-full"
            contentClassName="space-y-4"
            description={convenioDetail.data.convenio.convenente_nome || "Detalhamento financeiro, vigência e parcelas"}
            title={convenioDetail.data.convenio.numero_convenio || "Convênio"}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border/80 bg-background/70 p-4">
                <p className={FILTER_LABEL_CLASS}>Valor total</p>
                <p className="mt-2 text-lg font-semibold text-foreground">
                  <Money value={convenioDetail.data.agregados.valor_total_parcelas} />
                </p>
              </div>
              <div className="rounded-xl border border-border/80 bg-background/70 p-4">
                <p className={FILTER_LABEL_CLASS}>Pago</p>
                <p className="mt-2 text-lg font-semibold text-success">
                  <Money value={convenioDetail.data.agregados.valor_pago} />
                </p>
              </div>
              <div className="rounded-xl border border-border/80 bg-background/70 p-4">
                <p className={FILTER_LABEL_CLASS}>Em aberto</p>
                <p className="mt-2 text-lg font-semibold text-warning-foreground">
                  <Money value={convenioDetail.data.agregados.valor_em_aberto} />
                </p>
              </div>
              <div className="rounded-xl border border-border/80 bg-background/70 p-4">
                <p className={FILTER_LABEL_CLASS}>Execução</p>
                <p className="mt-2 text-lg font-semibold text-foreground">
                  {convenioDetail.data.agregados.percentual_execucao}%
                </p>
              </div>
            </div>

            <Tabs key={selectedConvenioId} defaultValue="geral">
              <TabsList className="flex w-full flex-wrap">
                <TabsTrigger value="geral">Geral</TabsTrigger>
                <TabsTrigger value="parcelas">Parcelas</TabsTrigger>
                <TabsTrigger value="pi">Plano interno</TabsTrigger>
              </TabsList>

              <TabsContent className="mt-4 space-y-4" value="geral">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border/80 bg-background/70 p-4">
                    <p className={FILTER_LABEL_CLASS}>Município</p>
                    <p className="mt-2 font-medium text-foreground">
                      {convenioDetail.data.convenio.municipio?.nome || "-"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/80 bg-background/70 p-4">
                    <p className={FILTER_LABEL_CLASS}>Órgão</p>
                    <p className="mt-2 font-medium text-foreground">
                      {convenioDetail.data.convenio.orgao?.sigla ||
                        convenioDetail.data.convenio.orgao?.nome ||
                        "-"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/80 bg-background/70 p-4">
                    <p className={FILTER_LABEL_CLASS}>Início</p>
                    <p className="mt-2 font-medium text-foreground">
                      <DatePt value={convenioDetail.data.convenio.data_inicio} />
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/80 bg-background/70 p-4">
                    <p className={FILTER_LABEL_CLASS}>Fim</p>
                    <p className="mt-2 font-medium text-foreground">
                      <DatePt value={convenioDetail.data.convenio.data_fim} />
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/80 bg-background/70 p-4 sm:col-span-2">
                    <p className={FILTER_LABEL_CLASS}>Objeto</p>
                    <p className="mt-2 text-sm leading-6 text-foreground">
                      {convenioDetail.data.convenio.objeto || "Sem objeto detalhado."}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button asChild size="sm" variant="outline">
                    <AppLink to={`/convenios/${convenioDetail.data.convenio.id}/editar`}>Editar</AppLink>
                  </Button>
                  <Button asChild size="sm" variant="ghost">
                    <AppLink to={`/convenios/${convenioDetail.data.convenio.id}`}>Abrir página completa</AppLink>
                  </Button>
                </div>
              </TabsContent>

              <TabsContent className="mt-4 space-y-4" value="parcelas">
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant={parcelaSituacao === undefined ? "default" : "outline"}
                    onClick={() => {
                      setParam("parcela_situacao", undefined);
                      setParam("parcelas_page", 1);
                    }}
                  >
                    Todas
                  </Button>
                  <Button
                    size="sm"
                    variant={parcelaSituacao === "PAGA" ? "default" : "outline"}
                    onClick={() => {
                      setParam("parcela_situacao", "PAGA");
                      setParam("parcelas_page", 1);
                    }}
                  >
                    Pagas
                  </Button>
                  <Button
                    size="sm"
                    variant={parcelaSituacao === "EM_ABERTO" ? "default" : "outline"}
                    onClick={() => {
                      setParam("parcela_situacao", "EM_ABERTO");
                      setParam("parcelas_page", 1);
                    }}
                  >
                    Em aberto
                  </Button>
                </div>

                <div className="max-h-[360px] overflow-auto rounded-xl border border-border/80">
                  <Table>
                    <thead>
                      <tr>
                        <Th>#</Th>
                        <Th>Status</Th>
                        <Th>Previsto</Th>
                        <Th>Pago</Th>
                        <Th>Data pagamento</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {convenioDetail.data.parcelas.results.map((parcela) => (
                        <tr
                          key={parcela.id}
                          className={cn(
                            parcela.situacao_financeira === "EM_ABERTO" && "bg-warning/[0.08]"
                          )}
                        >
                          <Td>{parcela.numero || "-"}</Td>
                          <Td>
                            <StatusBadge tone={getParcelaStatusTone(parcela)}>
                              {statusLabel(parcela.situacao)}
                            </StatusBadge>
                          </Td>
                          <Td>
                            <Money value={parcela.valor_previsto} />
                          </Td>
                          <Td>
                            <Money value={parcela.valor_pago} />
                          </Td>
                          <Td>
                            <DatePt value={parcela.data_pagamento} />
                          </Td>
                        </tr>
                      ))}
                      {convenioDetail.data.parcelas.results.length === 0 ? (
                        <tr>
                          <Td className="text-center text-muted-foreground" colSpan={5}>
                            Nenhuma parcela encontrada.
                          </Td>
                        </tr>
                      ) : null}
                    </tbody>
                  </Table>
                </div>

                <Pagination
                  onPageChange={(nextPage) => setParam("parcelas_page", nextPage)}
                  onPerPageChange={() => {}}
                  pagination={{
                    currentPage: convenioDetail.data.parcelas.pagination.page,
                    perPage: convenioDetail.data.parcelas.pagination.perPage,
                    total: convenioDetail.data.parcelas.pagination.total,
                    totalPages: convenioDetail.data.parcelas.pagination.lastPage
                  }}
                />
              </TabsContent>

              <TabsContent className="mt-4 space-y-3" value="pi">
                {(convenioDetail.data.convenio.planos_internos_detalhes ?? []).length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {(convenioDetail.data.convenio.planos_internos_detalhes ?? []).map((pi) => (
                      <Badge key={pi.id} variant="outline">
                        {pi.codigo}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    compact
                    description="Os planos internos vinculados a este convênio aparecerão aqui."
                    title="Nenhum plano interno vinculado"
                  />
                )}
              </TabsContent>
            </Tabs>
          </SectionCard>
        ) : null}
      </div>
    </section>
  );
}
