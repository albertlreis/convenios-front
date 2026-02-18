import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronUp, RefreshCcw, Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useEleitoral, useEleitoralLookups, useEleitoralMunicipioDetail } from "@/api/hooks/eleitoral";
import { DatePt } from "@/components/common/DatePt";
import { Pagination } from "@/components/data/Pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, Td, Th } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function toNumber(value: string | null) {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

const FILTER_KEYS = ["q", "municipio_id", "ano_eleicao", "partido_id", "vigente_hoje"] as const;

type FilterKey = (typeof FILTER_KEYS)[number];

function mandatoAtivoHoje(inicio?: string | null, fim?: string | null) {
  if (!inicio || !fim) return false;

  const now = new Date();
  const start = new Date(`${inicio}T00:00:00`);
  const end = new Date(`${fim}T23:59:59`);
  return start <= now && end >= now;
}

export function EleitoralPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [anoDetalhe, setAnoDetalhe] = useState<number | undefined>(undefined);

  const page = toNumber(searchParams.get("page")) ?? 1;
  const perPage = toNumber(searchParams.get("per_page")) ?? 20;
  const selectedMunicipioId = toNumber(searchParams.get("municipio_detalhe"));

  const filters = {
    q: searchParams.get("q") || undefined,
    municipio_id: toNumber(searchParams.get("municipio_id")),
    ano_eleicao: toNumber(searchParams.get("ano_eleicao")),
    partido_id: toNumber(searchParams.get("partido_id")),
    vigente_hoje: searchParams.get("vigente_hoje") === "1" ? true : undefined,
    orderBy:
      (searchParams.get("orderBy") as
        | "ano_eleicao"
        | "municipio_nome"
        | "partido_sigla"
        | "prefeito_nome"
        | "mandato_inicio"
        | null) ?? "ano_eleicao",
    direction: (searchParams.get("direction") as "asc" | "desc" | null) ?? "desc"
  };

  const [draft, setDraft] = useState(filters);
  useEffect(() => setDraft(filters), [searchParams.toString()]);

  const eleitoral = useEleitoral(filters, { page, per_page: perPage });
  const lookups = useEleitoralLookups(undefined, 300);
  const detalhe = useEleitoralMunicipioDetail(selectedMunicipioId);

  const mandatosFiltrados = useMemo(() => {
    if (!detalhe.data?.mandatos) return [];
    if (!anoDetalhe) return detalhe.data.mandatos;
    return detalhe.data.mandatos.filter((item) => item.ano_eleicao === anoDetalhe);
  }, [detalhe.data?.mandatos, anoDetalhe]);

  useEffect(() => {
    if (!detalhe.data?.anos_disponiveis.length) {
      setAnoDetalhe(undefined);
      return;
    }
    if (anoDetalhe && detalhe.data.anos_disponiveis.includes(anoDetalhe)) {
      return;
    }
    setAnoDetalhe(detalhe.data.anos_disponiveis[0]);
  }, [detalhe.data?.anos_disponiveis, anoDetalhe]);

  function setParam(key: string, value: string | number | undefined) {
    const next = new URLSearchParams(searchParams);
    if (value === undefined || value === "") next.delete(key);
    else next.set(key, String(value));
    setSearchParams(next, { replace: true });
  }

  function applyFilters() {
    const next = new URLSearchParams(searchParams);
    FILTER_KEYS.forEach((key) => next.delete(key));

    if (draft.q) next.set("q", draft.q);
    if (draft.municipio_id) next.set("municipio_id", String(draft.municipio_id));
    if (draft.ano_eleicao) next.set("ano_eleicao", String(draft.ano_eleicao));
    if (draft.partido_id) next.set("partido_id", String(draft.partido_id));
    if (draft.vigente_hoje) next.set("vigente_hoje", "1");

    next.set("page", "1");
    setSearchParams(next, { replace: true });
  }

  function clearFilters() {
    const next = new URLSearchParams(searchParams);
    FILTER_KEYS.forEach((key) => next.delete(key));
    next.set("page", "1");
    setSearchParams(next, { replace: true });
  }

  function removeFilter(key: FilterKey) {
    const next = new URLSearchParams(searchParams);
    next.delete(key);
    next.set("page", "1");
    setSearchParams(next, { replace: true });
  }

  const chips = useMemo(() => {
    const items: Array<{ key: FilterKey; label: string }> = [];

    if (filters.q) items.push({ key: "q", label: `Busca: ${filters.q}` });

    if (filters.municipio_id) {
      const municipio = lookups.data?.municipios.find((item) => item.id === filters.municipio_id);
      items.push({ key: "municipio_id", label: `Municipio: ${municipio?.nome ?? filters.municipio_id}` });
    }

    if (filters.ano_eleicao) {
      items.push({ key: "ano_eleicao", label: `Ano: ${filters.ano_eleicao}` });
    }

    if (filters.partido_id) {
      const partido = lookups.data?.partidos.find((item) => item.id === filters.partido_id);
      items.push({ key: "partido_id", label: `Partido: ${partido?.sigla ?? filters.partido_id}` });
    }

    if (filters.vigente_hoje) {
      items.push({ key: "vigente_hoje", label: "Apenas mandatos vigentes" });
    }

    return items;
  }, [filters, lookups.data?.municipios, lookups.data?.partidos]);

  const kpis = eleitoral.data?.meta.kpis;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold">Dados eleitorais</h3>
          <p className="text-sm text-muted-foreground">
            {eleitoral.isLoading ? "Carregando..." : `${eleitoral.data?.pagination.total ?? 0} registros`}
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={clearFilters}>Limpar filtros</Button>
          <Button variant="outline" disabled>Exportar</Button>
          <Button variant="outline" onClick={() => { void eleitoral.refetch(); if (selectedMunicipioId) void detalhe.refetch(); }}>
            <RefreshCcw className="mr-2 h-4 w-4" /> Atualizar
          </Button>
        </div>
      </div>

      <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
        <Card><CardHeader><CardTitle className="text-xs">Mandatos</CardTitle><p className="text-xl font-semibold">{kpis?.total_mandatos ?? 0}</p></CardHeader></Card>
        <Card><CardHeader><CardTitle className="text-xs">Municipios</CardTitle><p className="text-xl font-semibold">{kpis?.total_municipios ?? 0}</p></CardHeader></Card>
        <Card><CardHeader><CardTitle className="text-xs">Prefeitos</CardTitle><p className="text-xl font-semibold">{kpis?.total_prefeitos ?? 0}</p></CardHeader></Card>
        <Card><CardHeader><CardTitle className="text-xs">Partidos</CardTitle><p className="text-xl font-semibold">{kpis?.total_partidos ?? 0}</p></CardHeader></Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between w-full">
            Filtros
            <Button variant="ghost" size="sm" onClick={() => setFiltersOpen((v) => !v)}>
              {filtersOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </CardTitle>
        </CardHeader>

        {filtersOpen ? (
          <div className="grid gap-3 md:grid-cols-4">
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-medium">Busca</label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  className="pl-8"
                  placeholder="Municipio, prefeito ou partido"
                  value={draft.q ?? ""}
                  onChange={(event) => setDraft((current) => ({ ...current, q: event.target.value || undefined }))}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Municipio</label>
              <NativeSelect
                value={draft.municipio_id ?? ""}
                onChange={(event) => setDraft((current) => ({ ...current, municipio_id: event.target.value ? Number(event.target.value) : undefined }))}
              >
                <option value="">Todos</option>
                {(lookups.data?.municipios ?? []).map((municipio) => <option key={municipio.id} value={municipio.id}>{municipio.nome}</option>)}
              </NativeSelect>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Ano da eleicao</label>
              <NativeSelect
                value={draft.ano_eleicao ?? ""}
                onChange={(event) => setDraft((current) => ({ ...current, ano_eleicao: event.target.value ? Number(event.target.value) : undefined }))}
              >
                <option value="">Todos</option>
                {(lookups.data?.anos ?? []).map((ano) => <option key={ano} value={ano}>{ano}</option>)}
              </NativeSelect>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Partido</label>
              <NativeSelect
                value={draft.partido_id ?? ""}
                onChange={(event) => setDraft((current) => ({ ...current, partido_id: event.target.value ? Number(event.target.value) : undefined }))}
              >
                <option value="">Todos</option>
                {(lookups.data?.partidos ?? []).map((partido) => (
                  <option key={partido.id} value={partido.id}>{partido.sigla ?? partido.nome ?? `Partido ${partido.id}`}</option>
                ))}
              </NativeSelect>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Mandato vigente</label>
              <NativeSelect
                value={draft.vigente_hoje ? "1" : ""}
                onChange={(event) => setDraft((current) => ({ ...current, vigente_hoje: event.target.value === "1" ? true : undefined }))}
              >
                <option value="">Todos</option>
                <option value="1">Somente vigentes</option>
              </NativeSelect>
            </div>

            <div className="md:col-span-4 flex justify-end gap-2">
              <Button variant="outline" onClick={clearFilters}>Limpar</Button>
              <Button onClick={applyFilters}>Aplicar</Button>
            </div>
          </div>
        ) : null}

        {chips.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {chips.map((chip) => (
              <button key={chip.key} className="rounded-full border px-2 py-1 text-xs" onClick={() => removeFilter(chip.key)}>
                {chip.label} x
              </button>
            ))}
          </div>
        ) : null}
      </Card>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardHeader><CardTitle>Lista consolidada</CardTitle></CardHeader>
          {eleitoral.isLoading ? (
            <div className="space-y-2"><Skeleton className="h-10" /><Skeleton className="h-10" /><Skeleton className="h-10" /></div>
          ) : eleitoral.isError ? (
            <div className="rounded border border-destructive/40 p-3 text-sm">Erro ao carregar dados. <Button size="sm" variant="outline" onClick={() => void eleitoral.refetch()}>Tentar novamente</Button></div>
          ) : (
            <>
              <div className="overflow-auto rounded border">
                <Table>
                  <thead><tr><Th>Municipio</Th><Th>Ano</Th><Th>Partido</Th><Th>Prefeito</Th><Th>Vigente</Th></tr></thead>
                  <tbody>
                    {(eleitoral.data?.results ?? []).map((item) => (
                      <tr key={item.id} className="cursor-pointer hover:bg-muted/30" onClick={() => setParam("municipio_detalhe", item.municipio_id)}>
                        <Td>{item.municipio.nome}</Td>
                        <Td>{item.ano_eleicao}</Td>
                        <Td>{item.partido?.sigla ?? "-"}</Td>
                        <Td>{item.prefeito.nome_urna ?? item.prefeito.nome_completo}</Td>
                        <Td>{mandatoAtivoHoje(item.mandato_inicio, item.mandato_fim) ? <Badge className="bg-emerald-100 text-emerald-800">Sim</Badge> : <Badge>Nao</Badge>}</Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>

              <div className="mt-3">
                <Pagination
                  pagination={{
                    currentPage: eleitoral.data?.pagination.page ?? 1,
                    perPage: eleitoral.data?.pagination.perPage ?? perPage,
                    total: eleitoral.data?.pagination.total ?? 0,
                    totalPages: eleitoral.data?.pagination.lastPage ?? 1
                  }}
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
          <CardHeader><CardTitle>Detalhe do municipio</CardTitle></CardHeader>
          {!selectedMunicipioId ? (
            <p className="text-sm text-muted-foreground">Selecione um municipio na lista.</p>
          ) : detalhe.isLoading ? (
            <div className="space-y-2"><Skeleton className="h-10" /><Skeleton className="h-24" /></div>
          ) : detalhe.isError ? (
            <div className="rounded border border-destructive/40 p-3 text-sm">Erro ao carregar detalhe.</div>
          ) : detalhe.data ? (
            <div className="space-y-3">
              <div>
                <p className="text-base font-semibold">{detalhe.data.municipio.nome}</p>
                <p className="text-xs text-muted-foreground">{detalhe.data.municipio.regiao_integracao?.descricao || "-"}</p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded border p-2"><p className="text-xs text-muted-foreground">Mandatos</p><p className="font-semibold">{detalhe.data.kpis.total_mandatos}</p></div>
                <div className="rounded border p-2"><p className="text-xs text-muted-foreground">Partidos</p><p className="font-semibold">{detalhe.data.kpis.total_partidos}</p></div>
                <div className="rounded border p-2"><p className="text-xs text-muted-foreground">Prefeitos</p><p className="font-semibold">{detalhe.data.kpis.total_prefeitos}</p></div>
              </div>

              <Tabs defaultValue="mandatos">
                <TabsList>
                  <TabsTrigger value="mandatos">Mandatos</TabsTrigger>
                  <TabsTrigger value="eleicoes">Eleicoes</TabsTrigger>
                </TabsList>

                <TabsContent value="mandatos" className="mt-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-medium">Ano</label>
                    <NativeSelect value={anoDetalhe ?? ""} onChange={(event) => setAnoDetalhe(event.target.value ? Number(event.target.value) : undefined)}>
                      <option value="">Todos</option>
                      {detalhe.data.anos_disponiveis.map((ano) => <option key={ano} value={ano}>{ano}</option>)}
                    </NativeSelect>
                  </div>

                  <div className="max-h-[320px] overflow-auto rounded border">
                    <Table>
                      <thead><tr><Th>Ano</Th><Th>Prefeito</Th><Th>Partido</Th><Th>Inicio</Th><Th>Fim</Th></tr></thead>
                      <tbody>
                        {mandatosFiltrados.map((row) => (
                          <tr key={row.id}>
                            <Td>{row.ano_eleicao}</Td>
                            <Td>{row.prefeito?.nome_urna ?? row.prefeito?.nome_completo ?? "-"}</Td>
                            <Td>{row.partido?.sigla ?? "-"}</Td>
                            <Td><DatePt value={row.mandato_inicio} /></Td>
                            <Td><DatePt value={row.mandato_fim} /></Td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                </TabsContent>

                <TabsContent value="eleicoes" className="mt-3">
                  <div className="flex flex-wrap gap-2">
                    {detalhe.data.anos_disponiveis.map((ano) => <Badge key={ano}>{ano}</Badge>)}
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">Anos de eleicao disponiveis para este municipio.</p>
                </TabsContent>
              </Tabs>
            </div>
          ) : null}
        </Card>
      </div>
    </section>
  );
}
