import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronUp, FileDown, RefreshCcw, Search, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { api } from "@/api/http";
import { useConvenioDetail, useConvenioLookups, useConvenios } from "@/api/hooks/convenios";
import type { Convenio, ConvenioFilters } from "@/api/types";
import { publishToast } from "@/app/toastBus";
import { AppLink } from "@/components/AppLink";
import { DatePt } from "@/components/common/DatePt";
import { Money } from "@/components/common/Money";
import { Pagination } from "@/components/data/Pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, Td, Th } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

export function ConveniosListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(true);

  const page = toNumber(searchParams.get("page")) ?? 1;
  const perPage = toNumber(searchParams.get("per_page")) ?? 15;
  const orderBy = searchParams.get("orderBy") ?? "updated_at";
  const direction = (searchParams.get("direction") as "asc" | "desc") ?? "desc";
  const selectedConvenioId = toNumber(searchParams.get("convenio_id"));
  const parcelasPage = toNumber(searchParams.get("parcelas_page")) ?? 1;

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
  const convenioDetail = useConvenioDetail(selectedConvenioId, {
    parcelas_page: parcelasPage,
    parcelas_per_page: 25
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
    next.delete("parcela_situacao");
    setSearchParams(next, { replace: true });
  }

  const chips = [
    appliedFilters.q ? { key: "q" as const, label: `Busca: ${appliedFilters.q}` } : null,
    appliedFilters.municipio_id
      ? {
          key: "municipio_id" as const,
          label: `Municipio: ${lookups.data?.municipios.find((item) => item.id === appliedFilters.municipio_id)?.nome ?? appliedFilters.municipio_id}`
        }
      : null,
    appliedFilters.orgao_id
      ? {
          key: "orgao_id" as const,
          label: `Orgao: ${lookups.data?.orgaos.find((item) => item.id === appliedFilters.orgao_id)?.sigla ?? appliedFilters.orgao_id}`
        }
      : null,
    appliedFilters.situacao_financeira
      ? { key: "situacao_financeira" as const, label: `Financeiro: ${appliedFilters.situacao_financeira}` }
      : null,
    appliedFilters.vigencia_de ? { key: "vigencia_de" as const, label: `Vigencia de: ${appliedFilters.vigencia_de}` } : null,
    appliedFilters.vigencia_ate ? { key: "vigencia_ate" as const, label: `Vigencia ate: ${appliedFilters.vigencia_ate}` } : null,
    appliedFilters.data_pagamento_de ? { key: "data_pagamento_de" as const, label: `Pagamento de: ${appliedFilters.data_pagamento_de}` } : null,
    appliedFilters.data_pagamento_ate ? { key: "data_pagamento_ate" as const, label: `Pagamento ate: ${appliedFilters.data_pagamento_ate}` } : null,
    appliedFilters.pi_codigo ? { key: "pi_codigo" as const, label: `PI: ${appliedFilters.pi_codigo}` } : null,
    appliedFilters.numero_convenio ? { key: "numero_convenio" as const, label: `Numero: ${appliedFilters.numero_convenio}` } : null,
    appliedFilters.valor_total_min !== undefined
      ? { key: "valor_total_min" as const, label: `Valor total min: ${appliedFilters.valor_total_min}` }
      : null,
    appliedFilters.valor_total_max !== undefined
      ? { key: "valor_total_max" as const, label: `Valor total max: ${appliedFilters.valor_total_max}` }
      : null,
    appliedFilters.valor_em_aberto_min !== undefined
      ? { key: "valor_em_aberto_min" as const, label: `Aberto min: ${appliedFilters.valor_em_aberto_min}` }
      : null,
    appliedFilters.valor_em_aberto_max !== undefined
      ? { key: "valor_em_aberto_max" as const, label: `Aberto max: ${appliedFilters.valor_em_aberto_max}` }
      : null
  ].filter(Boolean) as Array<{ key: (typeof FILTER_KEYS)[number]; label: string }>;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold">Convenios</h3>
          <p className="text-sm text-muted-foreground">
            {convenios.isLoading ? "Carregando resultados..." : `${convenios.data?.pagination.total ?? 0} resultados`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={clearFilters}>Limpar filtros</Button>
          <Button variant="outline" disabled>Exportar</Button>
          <Button
            variant="outline"
            onClick={() => {
              void convenios.refetch();
              if (selectedConvenioId) void convenioDetail.refetch();
            }}
          >
            <RefreshCcw className="mr-2 h-4 w-4" />
            Atualizar
          </Button>
          <Button asChild>
            <AppLink to="/convenios/novo">Novo convenio</AppLink>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4" />
            Filtros
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={() => setFiltersOpen((current) => !current)}>
            {filtersOpen ? <>Recolher <ChevronUp className="ml-1 h-4 w-4" /></> : <>Expandir <ChevronDown className="ml-1 h-4 w-4" /></>}
          </Button>
        </CardHeader>

        {filtersOpen ? (
          <div className="grid gap-3 md:grid-cols-4">
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-medium">Busca geral</label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  className="pl-8"
                  value={draftFilters.q ?? ""}
                  onChange={(event) => setDraftFilters((current) => ({ ...current, q: event.target.value || undefined }))}
                  placeholder="Numero, objeto, municipio, orgao ou PI"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Numero do convenio</label>
              <Input value={draftFilters.numero_convenio ?? ""} onChange={(event) => setDraftFilters((current) => ({ ...current, numero_convenio: event.target.value || undefined }))} />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">PI (codigo)</label>
              <Input value={draftFilters.pi_codigo ?? ""} onChange={(event) => setDraftFilters((current) => ({ ...current, pi_codigo: event.target.value || undefined }))} />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Municipio</label>
              <NativeSelect
                value={draftFilters.municipio_id ?? ""}
                onChange={(event) => setDraftFilters((current) => ({ ...current, municipio_id: event.target.value ? Number(event.target.value) : undefined }))}
              >
                <option value="">Todos</option>
                {(lookups.data?.municipios ?? []).map((municipio) => <option key={municipio.id} value={municipio.id}>{municipio.nome}</option>)}
              </NativeSelect>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Orgao</label>
              <NativeSelect
                value={draftFilters.orgao_id ?? ""}
                onChange={(event) => setDraftFilters((current) => ({ ...current, orgao_id: event.target.value ? Number(event.target.value) : undefined }))}
              >
                <option value="">Todos</option>
                {(lookups.data?.orgaos ?? []).map((orgao) => <option key={orgao.id} value={orgao.id}>{orgao.sigla || orgao.nome || `Orgao ${orgao.id}`}</option>)}
              </NativeSelect>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Situacao financeira</label>
              <NativeSelect
                value={draftFilters.situacao_financeira ?? ""}
                onChange={(event) => setDraftFilters((current) => ({ ...current, situacao_financeira: (event.target.value as "EM_ABERTO" | "QUITADO" | "") || undefined }))}
              >
                <option value="">Todas</option>
                <option value="EM_ABERTO">Com parcelas em aberto</option>
                <option value="QUITADO">Sem parcelas em aberto</option>
              </NativeSelect>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Vigencia de</label>
              <Input type="date" value={draftFilters.vigencia_de ?? ""} onChange={(event) => setDraftFilters((current) => ({ ...current, vigencia_de: event.target.value || undefined }))} />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Vigencia ate</label>
              <Input type="date" value={draftFilters.vigencia_ate ?? ""} onChange={(event) => setDraftFilters((current) => ({ ...current, vigencia_ate: event.target.value || undefined }))} />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Pagamento de</label>
              <Input type="date" value={draftFilters.data_pagamento_de ?? ""} onChange={(event) => setDraftFilters((current) => ({ ...current, data_pagamento_de: event.target.value || undefined }))} />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Pagamento ate</label>
              <Input type="date" value={draftFilters.data_pagamento_ate ?? ""} onChange={(event) => setDraftFilters((current) => ({ ...current, data_pagamento_ate: event.target.value || undefined }))} />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Valor total min</label>
              <Input type="number" min={0} value={draftFilters.valor_total_min ?? ""} onChange={(event) => setDraftFilters((current) => ({ ...current, valor_total_min: event.target.value ? Number(event.target.value) : undefined }))} />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Valor total max</label>
              <Input type="number" min={0} value={draftFilters.valor_total_max ?? ""} onChange={(event) => setDraftFilters((current) => ({ ...current, valor_total_max: event.target.value ? Number(event.target.value) : undefined }))} />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Valor em aberto min</label>
              <Input type="number" min={0} value={draftFilters.valor_em_aberto_min ?? ""} onChange={(event) => setDraftFilters((current) => ({ ...current, valor_em_aberto_min: event.target.value ? Number(event.target.value) : undefined }))} />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Valor em aberto max</label>
              <Input type="number" min={0} value={draftFilters.valor_em_aberto_max ?? ""} onChange={(event) => setDraftFilters((current) => ({ ...current, valor_em_aberto_max: event.target.value ? Number(event.target.value) : undefined }))} />
            </div>

            <div className="md:col-span-4 flex justify-end gap-2">
              <Button variant="outline" onClick={clearFilters}>Limpar</Button>
              <Button onClick={applyFilters}>Aplicar filtros</Button>
            </div>
          </div>
        ) : null}

        {chips.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {chips.map((chip) => (
              <button key={chip.key} type="button" className="inline-flex items-center rounded-full border px-2 py-1 text-xs hover:bg-muted" onClick={() => removeFilter(chip.key)}>
                {chip.label} <span className="ml-1">x</span>
              </button>
            ))}
          </div>
        ) : null}
      </Card>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Lista de convenios</CardTitle>
          </CardHeader>

          {convenios.isLoading ? (
            <div className="space-y-2"><Skeleton className="h-10" /><Skeleton className="h-10" /><Skeleton className="h-10" /></div>
          ) : convenios.isError ? (
            <div className="rounded border border-destructive/30 bg-destructive/5 p-3 text-sm">Falha ao carregar convenios.
              <Button className="ml-2" size="sm" variant="outline" onClick={() => void convenios.refetch()}>Tentar novamente</Button>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto rounded border">
                <Table>
                  <thead>
                    <tr>
                      <Th className="cursor-pointer" onClick={() => toggleSort("numero_convenio")}>Numero</Th>
                      <Th className="cursor-pointer" onClick={() => toggleSort("municipio_nome")}>Municipio</Th>
                      <Th className="cursor-pointer" onClick={() => toggleSort("orgao_sigla")}>Orgao</Th>
                      <Th className="cursor-pointer" onClick={() => toggleSort("valor_em_aberto")}>Aberto</Th>
                      <Th className="cursor-pointer" onClick={() => toggleSort("updated_at")}>Atualizado</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {(convenios.data?.items ?? []).map((convenio) => (
                      <tr key={convenio.id} className={cn("cursor-pointer hover:bg-muted/30", selectedConvenioId === convenio.id && "bg-secondary/40")} onClick={() => selectConvenio(convenio)}>
                        <Td><div className="font-medium">{convenio.numero_convenio || "-"}</div></Td>
                        <Td>{convenio.municipio?.nome || "-"}</Td>
                        <Td>{convenio.orgao?.sigla || convenio.orgao?.nome || "-"}</Td>
                        <Td><Money value={convenio.parcelas_agg?.valor_em_aberto_total ?? 0} /></Td>
                        <Td className="text-xs text-muted-foreground">{convenio.updated_at ? new Date(convenio.updated_at).toLocaleDateString("pt-BR") : "-"}</Td>
                      </tr>
                    ))}
                    {(convenios.data?.items ?? []).length === 0 ? <tr><Td colSpan={5} className="text-center text-muted-foreground">Nenhum convenio encontrado para os filtros aplicados.</Td></tr> : null}
                  </tbody>
                </Table>
              </div>

              <div className="mt-3">
                <Pagination
                  pagination={convenios.data?.pagination ?? { currentPage: 1, perPage, total: 0, totalPages: 1 }}
                  onPageChange={(nextPage) => setParam("page", nextPage)}
                  onPerPageChange={(nextPerPage) => {
                    setParam("per_page", nextPerPage);
                    setParam("page", 1);
                  }}
                />
              </div>
            </>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Detalhe do convenio</CardTitle>
          </CardHeader>

          {!selectedConvenioId ? (
            <p className="text-sm text-muted-foreground">Selecione um convenio na tabela para visualizar detalhes.</p>
          ) : convenioDetail.isLoading ? (
            <div className="space-y-2"><Skeleton className="h-10" /><Skeleton className="h-20" /><Skeleton className="h-20" /></div>
          ) : convenioDetail.isError ? (
            <div className="rounded border border-destructive/30 bg-destructive/5 p-3 text-sm">Falha ao carregar detalhes do convenio.
              <Button className="ml-2" size="sm" variant="outline" onClick={() => void convenioDetail.refetch()}>Tentar novamente</Button>
            </div>
          ) : convenioDetail.data ? (
            <div className="space-y-4">
              <div>
                <h4 className="text-base font-semibold">{convenioDetail.data.convenio.numero_convenio || "Convenio"}</h4>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded border p-2"><p className="text-xs text-muted-foreground">Valor total</p><p className="font-semibold"><Money value={convenioDetail.data.agregados.valor_total_parcelas} /></p></div>
                <div className="rounded border p-2"><p className="text-xs text-muted-foreground">Pago</p><p className="font-semibold text-emerald-700"><Money value={convenioDetail.data.agregados.valor_pago} /></p></div>
                <div className="rounded border p-2"><p className="text-xs text-muted-foreground">Em aberto</p><p className="font-semibold text-amber-700"><Money value={convenioDetail.data.agregados.valor_em_aberto} /></p></div>
                <div className="rounded border p-2"><p className="text-xs text-muted-foreground">Execucao</p><p className="font-semibold">{convenioDetail.data.agregados.percentual_execucao}%</p></div>
              </div>

              <Tabs defaultValue="geral">
                <TabsList>
                  <TabsTrigger value="geral">Geral</TabsTrigger>
                  <TabsTrigger value="parcelas">Parcelas</TabsTrigger>
                </TabsList>

                <TabsContent value="geral" className="mt-3 space-y-2 text-sm">
                  <div className="grid grid-cols-2 gap-2">
                    <div><p className="text-xs text-muted-foreground">Municipio</p><p>{convenioDetail.data.convenio.municipio?.nome || "-"}</p></div>
                    <div><p className="text-xs text-muted-foreground">Orgao</p><p>{convenioDetail.data.convenio.orgao?.sigla || convenioDetail.data.convenio.orgao?.nome || "-"}</p></div>
                    <div><p className="text-xs text-muted-foreground">Inicio</p><p><DatePt value={convenioDetail.data.convenio.data_inicio} /></p></div>
                    <div><p className="text-xs text-muted-foreground">Fim</p><p><DatePt value={convenioDetail.data.convenio.data_fim} /></p></div>
                    <div className="col-span-2"><p className="text-xs text-muted-foreground">Objeto</p><p>{convenioDetail.data.convenio.objeto || "-"}</p></div>
                    <div className="col-span-2"><p className="text-xs text-muted-foreground">Plano interno</p><p>{(convenioDetail.data.convenio.planos_internos_detalhes ?? []).length > 0 ? (convenioDetail.data.convenio.planos_internos_detalhes ?? []).map((pi) => pi.codigo).join(", ") : "Nenhum vinculado"}</p></div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button asChild size="sm" variant="outline"><AppLink to={`/convenios/${convenioDetail.data.convenio.id}/editar`}>Editar</AppLink></Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        try {
                          const res = await api.get(`/convenios/${convenioDetail.data.convenio.id}/pdf`, { responseType: "blob" });
                          const blob = res.data as Blob;
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement("a");
                          a.href = url;
                          a.download = `convenio-${(convenioDetail.data.convenio.numero_convenio || convenioDetail.data.convenio.id).toString().replace(/[^0-9a-zA-Z-]/g, "-")}.pdf`;
                          a.click();
                          URL.revokeObjectURL(url);
                        } catch {
                          publishToast({ title: "Erro ao exportar PDF", variant: "error" });
                        }
                      }}
                    >
                      <FileDown className="mr-1.5 h-4 w-4" />
                      Exportar PDF
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="parcelas" className="mt-3 space-y-3">
                  <div className="max-h-[320px] overflow-auto rounded border">
                    <Table>
                      <thead><tr><Th>#</Th><Th>Status</Th><Th>Previsto</Th><Th>Pago</Th><Th>Data pagamento</Th></tr></thead>
                      <tbody>
                        {convenioDetail.data.parcelas.results.map((parcela) => (
                          <tr key={parcela.id} className={cn(parcela.situacao_financeira === "EM_ABERTO" && "bg-amber-50/70")}>
                            <Td>{parcela.numero || "-"}</Td>
                            <Td><Badge className={parcela.situacao_financeira === "PAGA" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}>{statusLabel(parcela.situacao)}</Badge></Td>
                            <Td><Money value={parcela.valor_previsto} /></Td>
                            <Td><Money value={parcela.valor_pago} /></Td>
                            <Td><DatePt value={parcela.data_pagamento} /></Td>
                          </tr>
                        ))}
                        {convenioDetail.data.parcelas.results.length === 0 ? <tr><Td colSpan={5} className="text-center text-muted-foreground">Nenhuma parcela encontrada.</Td></tr> : null}
                      </tbody>
                    </Table>
                  </div>

                  <Pagination
                    pagination={{
                      currentPage: convenioDetail.data.parcelas.pagination.page,
                      perPage: convenioDetail.data.parcelas.pagination.perPage,
                      total: convenioDetail.data.parcelas.pagination.total,
                      totalPages: convenioDetail.data.parcelas.pagination.lastPage
                    }}
                    onPageChange={(nextPage) => setParam("parcelas_page", nextPage)}
                    onPerPageChange={() => {}}
                  />
                </TabsContent>
              </Tabs>
            </div>
          ) : null}
        </Card>
      </div>
    </section>
  );
}
