import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronUp, RefreshCcw } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useDemografia, useDemografiaLookups, useDemografiaMunicipioDetail } from "@/api/hooks/demografia";
import { Pagination } from "@/components/data/Pagination";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, Td, Th } from "@/components/ui/table";

function toNumber(value: string | null) {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

const FILTER_KEYS = ["q", "municipio_id", "regiao_integracao_id", "ano", "ano_de", "ano_ate"] as const;

export function DemografiaPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(true);

  const page = toNumber(searchParams.get("page")) ?? 1;
  const perPage = toNumber(searchParams.get("per_page")) ?? 20;
  const selectedMunicipioId = toNumber(searchParams.get("municipio_detalhe"));

  const filters = {
    q: searchParams.get("q") || undefined,
    municipio_id: toNumber(searchParams.get("municipio_id")),
    regiao_integracao_id: toNumber(searchParams.get("regiao_integracao_id")),
    ano: toNumber(searchParams.get("ano")),
    ano_de: toNumber(searchParams.get("ano_de")),
    ano_ate: toNumber(searchParams.get("ano_ate")),
    orderBy: (searchParams.get("orderBy") as "ano_ref" | "municipio_nome" | "populacao" | "eleitores" | null) ?? "municipio_nome",
    direction: (searchParams.get("direction") as "asc" | "desc" | null) ?? "asc",
  };

  const [draft, setDraft] = useState(filters);
  useEffect(() => setDraft(filters), [searchParams.toString()]);

  const demografia = useDemografia(filters, { page, per_page: perPage });
  const lookups = useDemografiaLookups(undefined, 300);
  const detalhe = useDemografiaMunicipioDetail(selectedMunicipioId);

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
    if (draft.regiao_integracao_id) next.set("regiao_integracao_id", String(draft.regiao_integracao_id));
    if (draft.ano) next.set("ano", String(draft.ano));
    if (draft.ano_de) next.set("ano_de", String(draft.ano_de));
    if (draft.ano_ate) next.set("ano_ate", String(draft.ano_ate));
    next.set("page", "1");
    setSearchParams(next, { replace: true });
  }

  function clearFilters() {
    const next = new URLSearchParams(searchParams);
    FILTER_KEYS.forEach((key) => next.delete(key));
    next.set("page", "1");
    setSearchParams(next, { replace: true });
  }

  const chips = useMemo(() => {
    const items: Array<{ key: (typeof FILTER_KEYS)[number]; label: string }> = [];
    if (filters.q) items.push({ key: "q", label: `Busca: ${filters.q}` });
    if (filters.municipio_id) items.push({ key: "municipio_id", label: `Municipio: ${filters.municipio_id}` });
    if (filters.regiao_integracao_id) items.push({ key: "regiao_integracao_id", label: `Regiao: ${filters.regiao_integracao_id}` });
    if (filters.ano) items.push({ key: "ano", label: `Ano: ${filters.ano}` });
    if (filters.ano_de) items.push({ key: "ano_de", label: `Ano de: ${filters.ano_de}` });
    if (filters.ano_ate) items.push({ key: "ano_ate", label: `Ano ate: ${filters.ano_ate}` });
    return items;
  }, [filters]);

  const kpis = demografia.data?.meta.kpis;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold">Demografia</h3>
          <p className="text-sm text-muted-foreground">
            {demografia.isLoading ? "Carregando..." : `${demografia.data?.pagination.total ?? 0} registros`}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={clearFilters}>Limpar filtros</Button>
          <Button variant="outline" onClick={() => void demografia.refetch()}>
            <RefreshCcw className="mr-2 h-4 w-4" /> Atualizar
          </Button>
        </div>
      </div>

      <div className="grid gap-2 md:grid-cols-3 xl:grid-cols-6">
        <Card><CardHeader><CardTitle className="text-xs">Municipios</CardTitle><p className="text-xl font-semibold">{kpis?.total_municipios ?? 0}</p></CardHeader></Card>
        <Card><CardHeader><CardTitle className="text-xs">Registros</CardTitle><p className="text-xl font-semibold">{kpis?.total_registros ?? 0}</p></CardHeader></Card>
        <Card><CardHeader><CardTitle className="text-xs">Populacao total</CardTitle><p className="text-xl font-semibold">{kpis?.total_populacao?.toLocaleString("pt-BR") ?? 0}</p></CardHeader></Card>
        <Card><CardHeader><CardTitle className="text-xs">Eleitores total</CardTitle><p className="text-xl font-semibold">{kpis?.total_eleitores?.toLocaleString("pt-BR") ?? 0}</p></CardHeader></Card>
        <Card><CardHeader><CardTitle className="text-xs">Media populacao</CardTitle><p className="text-xl font-semibold">{kpis?.media_populacao?.toLocaleString("pt-BR") ?? 0}</p></CardHeader></Card>
        <Card><CardHeader><CardTitle className="text-xs">Media eleitores</CardTitle><p className="text-xl font-semibold">{kpis?.media_eleitores?.toLocaleString("pt-BR") ?? 0}</p></CardHeader></Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Filtros
            <Button variant="ghost" size="sm" onClick={() => setFiltersOpen((v) => !v)}>
              {filtersOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </CardTitle>
        </CardHeader>
        {filtersOpen ? (
          <div className="grid gap-3 md:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium">Busca</label>
              <Input value={draft.q ?? ""} onChange={(e) => setDraft((c) => ({ ...c, q: e.target.value || undefined }))} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Municipio</label>
              <NativeSelect value={draft.municipio_id ?? ""} onChange={(e) => setDraft((c) => ({ ...c, municipio_id: e.target.value ? Number(e.target.value) : undefined }))}>
                <option value="">Todos</option>
                {(lookups.data?.municipios ?? []).map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
              </NativeSelect>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Regiao</label>
              <NativeSelect value={draft.regiao_integracao_id ?? ""} onChange={(e) => setDraft((c) => ({ ...c, regiao_integracao_id: e.target.value ? Number(e.target.value) : undefined }))}>
                <option value="">Todas</option>
                {(lookups.data?.regioes ?? []).map((r) => <option key={r.id} value={r.id}>{r.descricao}</option>)}
              </NativeSelect>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Ano</label>
              <NativeSelect value={draft.ano ?? ""} onChange={(e) => setDraft((c) => ({ ...c, ano: e.target.value ? Number(e.target.value) : undefined }))}>
                <option value="">Todos</option>
                {(lookups.data?.anos ?? []).map((a) => <option key={a} value={a}>{a}</option>)}
              </NativeSelect>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Ano de</label>
              <Input type="number" value={draft.ano_de ?? ""} onChange={(e) => setDraft((c) => ({ ...c, ano_de: e.target.value ? Number(e.target.value) : undefined }))} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Ano ate</label>
              <Input type="number" value={draft.ano_ate ?? ""} onChange={(e) => setDraft((c) => ({ ...c, ano_ate: e.target.value ? Number(e.target.value) : undefined }))} />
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
              <button key={chip.key} className="rounded-full border px-2 py-1 text-xs" onClick={() => setParam(chip.key, undefined)}>
                {chip.label} x
              </button>
            ))}
          </div>
        ) : null}
      </Card>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardHeader><CardTitle>Lista</CardTitle></CardHeader>
          {demografia.isLoading ? (
            <div className="space-y-2"><Skeleton className="h-10" /><Skeleton className="h-10" /><Skeleton className="h-10" /></div>
          ) : demografia.isError ? (
            <div className="rounded border border-destructive/40 p-3 text-sm">Erro ao carregar dados. <Button size="sm" variant="outline" onClick={() => void demografia.refetch()}>Tentar novamente</Button></div>
          ) : (
            <>
              <div className="overflow-auto rounded border">
                <Table>
                  <thead><tr><Th>Municipio</Th><Th>Ano</Th><Th>Populacao</Th><Th>Eleitores</Th></tr></thead>
                  <tbody>
                    {(demografia.data?.results ?? []).map((item) => (
                      <tr key={item.id} className="cursor-pointer hover:bg-muted/30" onClick={() => setParam("municipio_detalhe", item.municipio_id)}>
                        <Td>{item.municipio.nome}</Td>
                        <Td>{item.ano_ref}</Td>
                        <Td>{item.populacao.toLocaleString("pt-BR")}</Td>
                        <Td>{(item.eleitores ?? 0).toLocaleString("pt-BR")}</Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
              <div className="mt-3">
                <Pagination
                  pagination={{
                    currentPage: demografia.data?.pagination.page ?? 1,
                    perPage: demografia.data?.pagination.perPage ?? perPage,
                    total: demografia.data?.pagination.total ?? 0,
                    totalPages: demografia.data?.pagination.lastPage ?? 1,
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
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded border p-2"><p className="text-xs text-muted-foreground">Ano mais recente</p><p className="font-semibold">{detalhe.data.indicadores.ano_mais_recente ?? "-"}</p></div>
                <div className="rounded border p-2"><p className="text-xs text-muted-foreground">Registros</p><p className="font-semibold">{detalhe.data.indicadores.total_registros}</p></div>
              </div>
              <div className="max-h-[320px] overflow-auto rounded border">
                <Table>
                  <thead><tr><Th>Ano</Th><Th>Populacao</Th><Th>Eleitores</Th></tr></thead>
                  <tbody>
                    {detalhe.data.series.map((row) => (
                      <tr key={row.id}>
                        <Td>{row.ano_ref}</Td>
                        <Td>{row.populacao.toLocaleString("pt-BR")}</Td>
                        <Td>{(row.eleitores ?? 0).toLocaleString("pt-BR")}</Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </div>
          ) : null}
        </Card>
      </div>
    </section>
  );
}
