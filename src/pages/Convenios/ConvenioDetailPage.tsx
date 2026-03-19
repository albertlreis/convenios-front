import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "@/api/http";
import { useConvenio, useConvenioParcelas } from "@/api/hooks/convenios";
import { usePatchParcelaPagamento } from "@/api/hooks/parcelas";
import type { Parcela } from "@/api/types";
import { publishToast } from "@/app/toastBus";
import { FileDown } from "lucide-react";
import { AppLink } from "@/components/AppLink";
import { DatePt } from "@/components/common/DatePt";
import { Money } from "@/components/common/Money";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FinanceiroCard } from "@/pages/Convenios/components/FinanceiroCard";
import { ParcelaPagamentoDialog } from "@/pages/Convenios/components/ParcelaPagamentoDialog";
import { ParcelasTable } from "@/pages/Convenios/components/ParcelasTable";

export function ConvenioDetailPage() {
  const params = useParams();
  const convenioId = Number(params.id);
  const [selectedParcela, setSelectedParcela] = useState<Parcela | undefined>(undefined);

  const convenio = useConvenio(convenioId);
  const parcelas = useConvenioParcelas(convenioId, false, { page: 1, per_page: 200 });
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
            <h3 className="text-xl font-semibold">{convenio.data.numero_convenio || "Convenio sem numero"}</h3>
            <p className="text-sm text-muted-foreground">
              {convenio.data.orgao?.sigla || "-"} | {convenio.data.municipio?.nome || "-"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <AppLink to="/convenios">Voltar</AppLink>
            </Button>
            <Button asChild>
              <AppLink to={`/convenios/${convenio.data.id}/editar`}>Editar</AppLink>
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                try {
                  const res = await api.get(`/convenios/${convenio.data.id}/pdf`, { responseType: "blob" });
                  const blob = res.data as Blob;
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `convenio-${(convenio.data.numero_convenio || convenio.data.id).toString().replace(/[^0-9a-zA-Z-]/g, "-")}.pdf`;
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
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <Badge>Numero: {convenio.data.numero_convenio || "-"}</Badge>
          <Badge>PI: {convenio.data.plano_interno || "-"}</Badge>
          <Badge>
            Vigencia: <DatePt value={convenio.data.data_inicio} /> ate <DatePt value={convenio.data.data_fim} />
          </Badge>
          <Badge>
            Aberto: <Money value={agg?.valor_em_aberto_total ?? 0} />
          </Badge>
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
