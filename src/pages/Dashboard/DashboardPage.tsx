import { useMemo, useState } from "react";
import {
  BarChart3,
  CircleDollarSign,
  FilePlus2,
  RefreshCcw
} from "lucide-react";
import { publishToast } from "@/app/toastBus";
import {
  downloadConvenioPdf,
  downloadConveniosExcel,
  useConvenioLookups,
  useConvenios,
  useDeleteConvenio
} from "@/api/hooks/convenios";
import type { Convenio, ConveniosExcelExportConfig } from "@/api/types";
import { useIndicadoresHome } from "@/api/hooks/indicadores";
import { AppLink } from "@/components/AppLink";
import { Money } from "@/components/common/Money";
import { SkeletonCard } from "@/components/common/SkeletonCard";
import { Pagination } from "@/components/data/Pagination";
import { EmptyState } from "@/components/patterns/EmptyState";
import { ErrorState } from "@/components/patterns/ErrorState";
import { FilterPanel } from "@/components/patterns/FilterPanel";
import { LoadingState } from "@/components/patterns/LoadingState";
import { MetricCard } from "@/components/patterns/MetricCard";
import { PageHeroHeader } from "@/components/patterns/PageHeroHeader";
import { SectionCard } from "@/components/patterns/SectionCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/select";
import { Table, Td, Th } from "@/components/ui/table";
import { ConvenioActionsMenu } from "@/pages/Convenios/components/ConvenioActionsMenu";
import { ConvenioDetailDialog } from "@/pages/Convenios/components/ConvenioDetailDialog";
import { ConveniosExportDialog } from "@/pages/Convenios/components/ConveniosExportDialog";

const FILTER_LABEL_CLASS = "text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground";
const OBJECT_PREVIEW_STYLE = {
  display: "-webkit-box",
  overflow: "hidden",
  WebkitBoxOrient: "vertical" as const,
  WebkitLineClamp: 3
};

type SituacaoFinanceiraHome = "EM_ABERTO" | "QUITADO" | "TODOS";

function toNumber(value: string) {
  return value ? Number(value) : undefined;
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

function getValorGlobal(convenio: Convenio) {
  return Number(getValorDoOrgao(convenio) || 0) + Number(convenio.valor_contrapartida || 0);
}

function getSafeNumber(convenio: Convenio) {
  return (convenio.numero_convenio || `convenio-${convenio.id}`).replace(/[^0-9a-zA-Z-]+/g, "-");
}

export function DashboardPage() {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [showAll, setShowAll] = useState(false);
  const [detailConvenioId, setDetailConvenioId] = useState<number | null>(null);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [downloadingPdfId, setDownloadingPdfId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [downloadingList, setDownloadingList] = useState(false);
  const [filters, setFilters] = useState({
    municipio_id: "",
    orgao_id: "",
    pi_codigo: "",
    numero_convenio: "",
    situacao_financeira: "EM_ABERTO" as SituacaoFinanceiraHome
  });

  const indicadores = useIndicadoresHome();
  const lookups = useConvenioLookups(undefined, 300);
  const deleteConvenio = useDeleteConvenio();

  const requestFilters = useMemo(
    () => ({
      municipio_id: toNumber(filters.municipio_id),
      orgao_id: toNumber(filters.orgao_id),
      pi_codigo: filters.pi_codigo.trim() || undefined,
      numero_convenio: filters.numero_convenio.trim() || undefined,
      situacao_financeira: filters.situacao_financeira === "TODOS" ? undefined : filters.situacao_financeira,
      orderBy: "updated_at" as const,
      direction: "desc" as const
    }),
    [filters]
  );

  const municipioOptions = useMemo(
    () => [
      { value: "", label: "Todos" },
      ...(lookups.data?.municipios ?? []).map((municipio) => ({
        value: String(municipio.id),
        label: municipio.nome,
        keywords: municipio.uf || ""
      }))
    ],
    [lookups.data?.municipios]
  );

  const orgaoOptions = useMemo(
    () => [
      { value: "", label: "Todos" },
      ...(lookups.data?.orgaos ?? []).map((orgao) => ({
        value: String(orgao.id),
        label: orgao.sigla || orgao.nome || `Órgão ${orgao.id}`,
        keywords: orgao.nome || ""
      }))
    ],
    [lookups.data?.orgaos]
  );

  const situacaoFinanceiraOptions = useMemo(
    () => [
      { value: "EM_ABERTO", label: "Vigentes" },
      { value: "QUITADO", label: "Encerrados" },
      { value: "TODOS", label: "Todos" }
    ],
    []
  );

  const convenios = useConvenios(requestFilters, {
    page,
    per_page: showAll ? 0 : perPage
  });

  function updateFilter(key: keyof typeof filters, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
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

      publishToast({
        title: "PDF indisponível",
        description: message,
        variant: "error"
      });
    } finally {
      setDownloadingPdfId(null);
    }
  }

  async function handleDownloadFilteredExcel(config: ConveniosExcelExportConfig) {
    setDownloadingList(true);

    try {
      await downloadConveniosExcel(requestFilters, config, "convenios-home-filtrados.xlsx");
      publishToast({
        title: "Excel exportado",
        description: "A listagem filtrada de convênios foi exportada com sucesso.",
        variant: "success"
      });
      setExportDialogOpen(false);
    } catch (error) {
      const message =
        error && typeof error === "object" && "message" in error ? String(error.message) : "Falha ao exportar a listagem de convênios.";

      publishToast({
        title: "Exportação indisponível",
        description: message,
        variant: "error"
      });
    } finally {
      setDownloadingList(false);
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

      if (detailConvenioId === convenio.id) {
        setDetailConvenioId(null);
      }
      void convenios.refetch();
    } catch (error) {
      const message =
        error && typeof error === "object" && "message" in error ? String(error.message) : "Falha ao excluir o convênio.";

      publishToast({
        title: "Exclusão indisponível",
        description: message,
        variant: "error"
      });
    } finally {
      setDeletingId(null);
    }
  }

  const items = convenios.data?.items ?? [];

  return (
    <section className="space-y-6">
      <PageHeroHeader
        actions={
          <>
            <Button
              size="lg"
              variant="outline"
              onClick={() => {
                void indicadores.refetch();
                void convenios.refetch();
              }}
            >
              <RefreshCcw className="h-4 w-4" />
              Atualizar painel
            </Button>
            <Button asChild size="lg">
              <AppLink to="/convenios/novo">
                <FilePlus2 className="h-4 w-4" />
                Novo convênio
              </AppLink>
            </Button>
          </>
        }
        description="Painel principal de acompanhamento dos convênios com foco na operação financeira, exportação rápida e manutenção completa do cadastro."
        eyebrow="Painel administrativo"
        icon={<BarChart3 className="h-4 w-4" />}
        title="Painel de convênios"
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {indicadores.isLoading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : indicadores.isError ? (
          <div className="md:col-span-2 xl:col-span-4">
            <ErrorState
              action={
                <Button size="sm" variant="outline" onClick={() => void indicadores.refetch()}>
                  Tentar novamente
                </Button>
              }
              description="Não foi possível atualizar os indicadores principais da home."
              title="Falha ao carregar métricas"
            />
          </div>
        ) : (
          <>
            <MetricCard
              helper="Convênios vigentes, que seguem no acompanhamento financeiro."
              icon={<BarChart3 className="h-5 w-5" />}
              label="Vigentes"
              tone="warning"
              value={indicadores.data?.convenios_com_parcelas_em_aberto ?? 0}
            />
            <MetricCard
              helper="Soma do valor total dos convênios vigentes, usando o mesmo recorte operacional da home."
              icon={<CircleDollarSign className="h-5 w-5" />}
              label="Valor total"
              tone="neutral"
              value={<Money compact value={indicadores.data?.valor_total_convenio ?? 0} />}
            />
            <MetricCard
              helper="Soma já paga apenas nos convênios que ainda possuem parcelas em aberto."
              icon={<CircleDollarSign className="h-5 w-5" />}
              label="Valor total pago"
              tone="success"
              value={<Money compact value={indicadores.data?.valor_pago_total ?? 0} />}
            />
            <MetricCard
              helper="Saldo financeiro ainda pendente nas parcelas em aberto."
              icon={<CircleDollarSign className="h-5 w-5" />}
              label="Valor total em aberto"
              tone="primary"
              value={<Money compact value={indicadores.data?.valor_em_aberto_total ?? 0} />}
            />
          </>
        )}
      </div>

      <FilterPanel
        description="Os filtros abaixo afetam a tabela da home e também a exportação Excel da listagem filtrada."
        title="Filtrar convênios"
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-12">
          <div className="min-w-0 space-y-1.5 xl:col-span-3">
            <label className={FILTER_LABEL_CLASS}>Município</label>
            <SearchableSelect
              emptyMessage="Nenhum município encontrado."
              onValueChange={(nextValue) => updateFilter("municipio_id", nextValue)}
              options={municipioOptions}
              searchPlaceholder="Pesquisar município"
              title="Selecionar município"
              value={filters.municipio_id}
            />
          </div>

          <div className="min-w-0 space-y-1.5 xl:col-span-3">
            <label className={FILTER_LABEL_CLASS}>Órgão</label>
            <SearchableSelect
              emptyMessage="Nenhum órgão encontrado."
              onValueChange={(nextValue) => updateFilter("orgao_id", nextValue)}
              options={orgaoOptions}
              searchPlaceholder="Pesquisar órgão"
              title="Selecionar órgão"
              value={filters.orgao_id}
            />
          </div>

          <div className="min-w-0 space-y-1.5 xl:col-span-2">
            <label className={FILTER_LABEL_CLASS}>PI (código)</label>
            <Input
              onChange={(event) => updateFilter("pi_codigo", event.target.value)}
              placeholder="Ex.: 000123"
              value={filters.pi_codigo}
            />
          </div>

          <div className="min-w-0 space-y-1.5 xl:col-span-2">
            <label className={FILTER_LABEL_CLASS}>Número do convênio</label>
            <Input
              onChange={(event) => updateFilter("numero_convenio", event.target.value)}
              placeholder="Ex.: 123/2026"
              value={filters.numero_convenio}
            />
          </div>

          <div className="min-w-0 space-y-1.5 xl:col-span-2">
            <label className={FILTER_LABEL_CLASS}>Situação financeira</label>
            <SearchableSelect
              onValueChange={(nextValue) => updateFilter("situacao_financeira", nextValue)}
              options={situacaoFinanceiraOptions}
              searchPlaceholder="Pesquisar situação"
              title="Selecionar situação financeira"
              value={filters.situacao_financeira}
            />
          </div>
        </div>
      </FilterPanel>

      {convenios.isLoading ? (
        <LoadingState
          description="Carregando a lista principal de convênios conforme os filtros selecionados."
          lines={8}
          title="Lista de convênios"
        />
      ) : convenios.isError ? (
        <ErrorState
          action={
            <Button size="sm" variant="outline" onClick={() => void convenios.refetch()}>
              Tentar novamente
            </Button>
          }
          description="Não foi possível carregar a lista principal de convênios da home."
          title="Falha ao consultar convênios"
        />
      ) : (
        <SectionCard
          actions={
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setExportDialogOpen(true)} size="sm" variant="outline">
                {downloadingList ? "Exportando..." : "Exportar Excel"}
              </Button>
              <Button
                onClick={() => {
                  setShowAll((current) => !current);
                  setPage(1);
                }}
                size="sm"
                variant="outline"
              >
                {showAll ? "Voltar ao modo paginado" : "Abrir listagem completa"}
              </Button>
            </div>
          }
          contentClassName="space-y-4"
          description={
            showAll
              ? "Modo completo ativo. A home está exibindo todos os convênios compatíveis com os filtros atuais, sem paginação."
              : "Carteira principal de convênios da gestão, paginada por padrão em 10 registros e com exportação da listagem filtrada."
          }
          title="Lista de convênios"
        >
          {items.length === 0 ? (
            <EmptyState
              compact
              description="Nenhum convênio foi encontrado com o recorte atual. Ajuste os filtros para ampliar a consulta."
              title="Nenhum convênio encontrado"
            />
          ) : (
            <>
              <div className="overflow-x-auto rounded-xl border border-border/80">
                <Table>
                  <thead>
                    <tr>
                      <Th>Órgão</Th>
                      <Th>Município</Th>
                      <Th>Nº Conv</Th>
                      <Th>Objeto</Th>
                      <Th>Parcelas</Th>
                      <Th>Parcelas Pagas</Th>
                      <Th>Valor total</Th>
                      <Th>Total Pago</Th>
                      <Th>Total Aberto</Th>
                      <Th>Ações</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((convenio) => (
                      <tr key={convenio.id}>
                        <Td>{convenio.orgao?.sigla || convenio.orgao?.nome || "-"}</Td>
                        <Td>{convenio.municipio?.nome || "-"}</Td>
                        <Td className="font-semibold text-primary">{convenio.numero_convenio || "-"}</Td>
                        <Td>
                          <div
                            className="min-w-[240px] max-w-[360px] whitespace-normal break-words text-sm leading-6 text-foreground"
                            style={OBJECT_PREVIEW_STYLE}
                            title={convenio.objeto || ""}
                          >
                            {convenio.objeto || "Sem objeto informado."}
                          </div>
                        </Td>
                        <Td>{convenio.parcelas_agg?.parcelas_total ?? 0}</Td>
                        <Td>{convenio.parcelas_agg?.parcelas_pagas ?? 0}</Td>
                        <Td>
                          <Money value={getValorDoOrgao(convenio)} />
                        </Td>
                        <Td>
                          <Money value={convenio.parcelas_agg?.valor_pago_total ?? 0} />
                        </Td>
                        <Td>
                          <Money value={convenio.parcelas_agg?.valor_em_aberto_total ?? 0} />
                        </Td>
                        <Td>
                          <ConvenioActionsMenu
                            convenio={convenio}
                            deleting={deletingId === convenio.id}
                            downloadingPdf={downloadingPdfId === convenio.id}
                            onDelete={(current) => void handleDeleteConvenio(current)}
                            onDownloadPdf={(current) => void handleDownloadPdf(current)}
                            onOpenDetail={(current) => setDetailConvenioId(current.id)}
                          />
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>

              {!showAll ? (
                <Pagination
                  allowAll
                  onPageChange={setPage}
                  onPerPageChange={(nextPerPage) => {
                    if (nextPerPage === 0) {
                      setShowAll(true);
                      setPage(1);
                      return;
                    }
                    setPerPage(nextPerPage);
                    setPage(1);
                  }}
                  pagination={
                    convenios.data?.pagination ?? {
                      currentPage: 1,
                      perPage,
                      total: 0,
                      totalPages: 1
                    }
                  }
                  perPageOptions={[10, 25, 50]}
                />
              ) : (
                <div className="rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
                  {convenios.data?.pagination.total ?? items.length} convênios exibidos no modo completo.
                </div>
              )}
            </>
          )}
        </SectionCard>
      )}

      <ConvenioDetailDialog
        convenioId={detailConvenioId}
        onOpenChange={(nextOpen) => setDetailConvenioId(nextOpen ? detailConvenioId : null)}
        open={Boolean(detailConvenioId)}
      />
      <ConveniosExportDialog
        loading={downloadingList}
        onConfirm={handleDownloadFilteredExcel}
        onOpenChange={setExportDialogOpen}
        open={exportDialogOpen}
      />
    </section>
  );
}
