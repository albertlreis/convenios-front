import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useConvenio, useConvenioParcelas } from "@/api/hooks/convenios";
import { usePatchParcelaPagamento } from "@/api/hooks/parcelas";
import type { Parcela } from "@/api/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DatePt } from "@/components/common/DatePt";
import { Money } from "@/components/common/Money";
import { ParcelasTable } from "@/pages/Convenios/components/ParcelasTable";
import { ParcelaPagamentoDialog } from "@/pages/Convenios/components/ParcelaPagamentoDialog";
import { FinanceiroCard } from "@/pages/Convenios/components/FinanceiroCard";
import { publishToast } from "@/app/toastBus";

export function ConvenioDetailPage() {
  const params = useParams();
  const convenioId = Number(params.id);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [selectedParcela, setSelectedParcela] = useState<Parcela | undefined>(undefined);

  const convenio = useConvenio(convenioId);
  const parcelas = useConvenioParcelas(convenioId, onlyOpen, { page: 1, per_page: 200 });
  const patchPagamento = usePatchParcelaPagamento();

  const agg = useMemo(() => convenio.data?.parcelas_agg, [convenio.data?.parcelas_agg]);

  if (!convenio.data) {
    return <p className="text-sm text-muted-foreground">Carregando convenio...</p>;
  }

  return (
    <section className="space-y-4">
      <header className="rounded-lg border bg-card p-4 shadow-card">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xl font-semibold">{convenio.data.codigo || "Sem codigo"}</h3>
            <p className="text-sm text-muted-foreground">
              {convenio.data.orgao?.sigla || "-"} • {convenio.data.municipio_beneficiario?.nome || "-"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link to="/convenios">Voltar</Link>
            </Button>
            <Button asChild>
              <Link to={`/convenios/${convenio.data.id}/editar`}>Editar</Link>
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <Badge>Numero: {convenio.data.numero_convenio || "-"}</Badge>
          <Badge>PI: {convenio.data.plano_interno || "-"}</Badge>
          <Badge>
            Vigencia: <DatePt value={convenio.data.data_inicio} /> ate <DatePt value={convenio.data.data_fim} />
          </Badge>
          <Badge>Aberto: <Money value={agg?.valor_em_aberto_total ?? 0} /></Badge>
        </div>
      </header>

      <Tabs defaultValue="parcelas">
        <TabsList>
          <TabsTrigger value="parcelas">Parcelas</TabsTrigger>
          <TabsTrigger value="financeiro">Financeiro</TabsTrigger>
        </TabsList>

        <TabsContent value="parcelas" className="space-y-3">
          <Card>
            <CardHeader>
              <CardTitle>Parcelas</CardTitle>
              <Button variant="outline" size="sm" onClick={() => setOnlyOpen((current) => !current)}>
                {onlyOpen ? "Mostrar todas" : "Somente em aberto"}
              </Button>
            </CardHeader>
            <ParcelasTable parcelas={parcelas.data?.items ?? []} onEditarPagamento={setSelectedParcela} />
          </Card>
        </TabsContent>

        <TabsContent value="financeiro">
          <FinanceiroCard convenioId={convenioId} />
        </TabsContent>
      </Tabs>

      <ParcelaPagamentoDialog
        open={Boolean(selectedParcela)}
        parcela={selectedParcela}
        onClose={() => setSelectedParcela(undefined)}
        onSubmit={async (payload) => {
          if (!selectedParcela) {
            return;
          }

          await patchPagamento.mutateAsync({ id: selectedParcela.id, payload });
          publishToast({ title: "Parcela atualizada", variant: "success" });
        }}
      />
    </section>
  );
}