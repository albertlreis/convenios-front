import type { ReactNode } from "react";
import { FileText, Landmark, MapPinned, ReceiptText } from "lucide-react";
import { publishToast } from "@/app/toastBus";
import { downloadConvenioPdf, useConvenioDetail } from "@/api/hooks/convenios";
import { DatePt } from "@/components/common/DatePt";
import { Money } from "@/components/common/Money";
import { EmptyState } from "@/components/patterns/EmptyState";
import { ErrorState } from "@/components/patterns/ErrorState";
import { LoadingState } from "@/components/patterns/LoadingState";
import { StatusBadge } from "@/components/patterns/StatusBadge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, Td, Th } from "@/components/ui/table";

function getSafeNumber(id: number, numeroConvenio?: string | null) {
  return (numeroConvenio || `convenio-${id}`).replace(/[^0-9a-zA-Z-]+/g, "-");
}

function getValorDoOrgao(
  convenio?: {
    valor_total_calculado?: string | number | null;
    valor_total_informado?: string | number | null;
    valor_orgao?: string | number | null;
  } | null,
  valorTotalParcelas?: string | number | null
) {
  return (
    convenio?.valor_total_calculado ??
    convenio?.valor_total_informado ??
    convenio?.valor_orgao ??
    valorTotalParcelas ??
    0
  );
}

function getValorGlobal(
  convenio?: {
    valor_total_calculado?: string | number | null;
    valor_total_informado?: string | number | null;
    valor_orgao?: string | number | null;
    valor_contrapartida?: string | number | null;
  } | null,
  valorTotalParcelas?: string | number | null
) {
  return Number(getValorDoOrgao(convenio, valorTotalParcelas) || 0) + Number(convenio?.valor_contrapartida || 0);
}

export function ConvenioDetailDialog({
  convenioId,
  open,
  onOpenChange
}: {
  convenioId?: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const detail = useConvenioDetail(convenioId ?? undefined, {
    parcelas_per_page: 200
  });

  const convenio = detail.data?.convenio;
  const agregados = detail.data?.agregados;
  const parcelas = detail.data?.parcelas.results ?? [];

  async function handleDownloadPdf() {
    if (!convenio) return;

    try {
      await downloadConvenioPdf(convenio.id, `convenio-${getSafeNumber(convenio.id, convenio.numero_convenio)}.pdf`);
    } catch (error) {
      const message =
        error && typeof error === "object" && "message" in error ? String(error.message) : "Falha ao gerar o PDF do convênio.";
      publishToast({ title: "PDF indisponível", description: message, variant: "error" });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="h-[min(88vh,860px)] max-w-[1180px]">
        <DialogHeader>
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div className="min-w-0 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Detalhe do convênio</p>
              <DialogTitle>{convenio?.numero_convenio || "Convênio"}</DialogTitle>
              <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                {convenio?.objeto || "Sem objeto informado para este convênio."}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Button onClick={() => void handleDownloadPdf()} size="sm" variant="outline">
                <FileText className="h-4 w-4" />
                Gerar PDF
              </Button>
            </div>
          </div>
        </DialogHeader>

        {detail.isLoading ? (
          <LoadingState
            description="Carregando informações completas do convênio, incluindo parcelas e plano interno."
            lines={10}
            title="Detalhe do convênio"
          />
        ) : detail.isError || !convenio || !agregados ? (
          <ErrorState
            action={
              <Button size="sm" variant="outline" onClick={() => void detail.refetch()}>
                Tentar novamente
              </Button>
            }
            description="Não foi possível consultar os detalhes completos do convênio."
            title="Falha ao abrir detalhe"
          />
        ) : (
          <div className="grid min-h-0 gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
            <div className="min-w-0 space-y-6">
              <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-4">
                <InfoCard icon={<Landmark className="h-4 w-4" />} label="Órgão" value={convenio.orgao?.sigla || convenio.orgao?.nome || "-"} />
                <InfoCard icon={<MapPinned className="h-4 w-4" />} label="Município" value={convenio.municipio?.nome || "-"} />
                <InfoCard
                  icon={<ReceiptText className="h-4 w-4" />}
                  label="Situação financeira"
                  value={
                    <StatusBadge tone={agregados.parcelas_em_aberto > 0 ? "warning" : "success"}>
                      {agregados.parcelas_em_aberto > 0 ? "Vigente" : "Encerrado"}
                    </StatusBadge>
                  }
                />
                <InfoCard label="Planos internos" value={convenio.planos_internos?.length ? convenio.planos_internos.join(", ") : "-"} />
              </div>

              <section className="space-y-4 rounded-xl border border-border bg-card px-4 py-4">
                <SectionTitle title="Dados básicos" />
                <dl className="grid gap-4 md:grid-cols-2">
                  <DataItem label="Convenente" value={convenio.convenente_nome || "-"} />
                  <DataItem label="Grupo de despesa" value={convenio.grupo_despesa || "-"} />
                  <DataItem label="Data de início" value={<DatePt value={convenio.data_inicio} />} />
                  <DataItem label="Data de fim" value={<DatePt value={convenio.data_fim} />} />
                  <DataItem className="md:col-span-2" label="Objeto" value={convenio.objeto || "-"} />
                </dl>
              </section>

              <section className="space-y-3 rounded-xl border border-border bg-card px-4 py-4">
                <SectionTitle title="Parcelas" />
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                  <InlineMetric label="Total de parcelas" value={agregados.total_parcelas} />
                  <InlineMetric label="Parcelas pagas" value={agregados.parcelas_pagas} />
                  <InlineMetric label="Em aberto" value={agregados.parcelas_em_aberto} />
                  <InlineMetric label="Execução" value={`${Number(agregados.percentual_execucao).toFixed(2)}%`} />
                </div>
                {parcelas.length === 0 ? (
                  <EmptyState compact description="Este convênio ainda não possui parcelas registradas." title="Nenhuma parcela encontrada" />
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-border">
                    <Table>
                      <thead>
                        <tr>
                          <Th>Parcela</Th>
                          <Th>Situação</Th>
                          <Th>Previsto</Th>
                          <Th>Pago</Th>
                          <Th>Data pagamento</Th>
                          <Th>NE</Th>
                          <Th>Observações</Th>
                        </tr>
                      </thead>
                      <tbody>
                        {parcelas.map((parcela) => (
                          <tr key={parcela.id}>
                            <Td>{parcela.numero ?? "-"}</Td>
                            <Td>
                              <StatusBadge
                                tone={parcela.situacao === "CANCELADA" ? "danger" : parcela.situacao_financeira === "PAGA" ? "success" : "warning"}
                              >
                                {parcela.situacao_financeira === "PAGA"
                                  ? "Paga"
                                  : parcela.situacao === "CANCELADA"
                                    ? "Cancelada"
                                    : "Em aberto"}
                              </StatusBadge>
                            </Td>
                            <Td><Money value={parcela.valor_previsto} /></Td>
                            <Td><Money value={parcela.valor_pago} /></Td>
                            <Td><DatePt value={parcela.data_pagamento} /></Td>
                            <Td>
                              <div className="text-sm">
                                <div>{parcela.nota_empenho || "-"}</div>
                                <div className="text-xs text-muted-foreground">
                                  <DatePt value={parcela.data_ne} />
                                </div>
                              </div>
                            </Td>
                            <Td>
                              <div className="max-w-[220px] whitespace-normal break-words text-sm leading-6 text-foreground">
                                {parcela.observacoes || "-"}
                              </div>
                            </Td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                )}
              </section>
            </div>

            <div className="min-w-0 space-y-6">
              <section className="space-y-4 rounded-xl border border-border bg-card px-4 py-4">
                <SectionTitle title="Consolidado financeiro" />
                <dl className="grid gap-4">
                  <DataItem label="Valor global" value={<Money value={getValorGlobal(convenio, agregados.valor_total_parcelas)} />} />
                  <DataItem label="Valor pago" value={<Money value={agregados.valor_pago} />} />
                  <DataItem label="Valor em aberto" value={<Money value={agregados.valor_em_aberto} />} />
                  <DataItem label="Valor total" value={<Money value={getValorDoOrgao(convenio, agregados.valor_total_parcelas)} />} />
                  <DataItem label="Contrapartida" value={<Money value={convenio.valor_contrapartida} />} />
                  <DataItem label="Aditivo" value={<Money value={convenio.valor_aditivo} />} />
                </dl>
              </section>

              <section className="space-y-4 rounded-xl border border-border bg-card px-4 py-4">
                <SectionTitle title="Plano interno" />
                {convenio.planos_internos?.length ? (
                  <div className="flex flex-wrap gap-2">
                    {convenio.planos_internos.map((codigo) => (
                      <span
                        key={codigo}
                        className="inline-flex rounded-md border border-border bg-muted/30 px-2.5 py-1.5 text-sm font-medium text-foreground"
                      >
                        {codigo}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm leading-6 text-muted-foreground">Nenhum plano interno vinculado a este convênio.</p>
                )}
              </section>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function SectionTitle({ title }: { title: string }) {
  return <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">{title}</h3>;
}

function InfoCard({
  label,
  value,
  icon
}: {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-card px-4 py-3">
      <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <div className="min-w-0 text-sm font-medium leading-6 text-foreground">{value}</div>
    </div>
  );
}

function DataItem({
  label,
  value,
  className
}: {
  label: string;
  value: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</dt>
      <dd className="mt-1 break-words text-sm leading-6 text-foreground">{value}</dd>
    </div>
  );
}

function InlineMetric({
  label,
  value
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-muted/30 px-3 py-3">
      <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</div>
      <div className="mt-1 text-lg font-semibold text-foreground">{value}</div>
    </div>
  );
}
