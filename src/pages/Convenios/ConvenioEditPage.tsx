import { useState } from "react";
import { useParams } from "react-router-dom";
import { useConvenio, useConvenioParcelas, useUpdateConvenio } from "@/api/hooks/convenios";
import {
  useCreateParcela,
  useDeleteParcela,
  usePatchParcelaPagamento,
  useUpdateParcela
} from "@/api/hooks/parcelas";
import { useMunicipios } from "@/api/hooks/municipios";
import { useOrgaos } from "@/api/hooks/orgaos";
import type { Parcela } from "@/api/types";
import { publishToast } from "@/app/toastBus";
import { AppLink } from "@/components/AppLink";
import { DatePt } from "@/components/common/DatePt";
import { Money } from "@/components/common/Money";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, Td, Th } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useSafeNavigate } from "@/hooks/useSafeNavigate";
import { ConvenioForm } from "@/pages/Convenios/components/ConvenioForm";
import { ParcelaFormDialog } from "@/pages/Convenios/components/ParcelaFormDialog";
import { ParcelaPagamentoDialog } from "@/pages/Convenios/components/ParcelaPagamentoDialog";
import { Plus, Pencil, Trash2 } from "lucide-react";

export function ConvenioEditPage() {
  const params = useParams();
  const convenioId = Number(params.id);
  const navigate = useSafeNavigate();
  const [parcelaEdit, setParcelaEdit] = useState<Parcela | undefined>(undefined);
  const [parcelaCreate, setParcelaCreate] = useState(false);
  const [parcelaPagamento, setParcelaPagamento] = useState<Parcela | undefined>(undefined);

  const convenio = useConvenio(convenioId);
  const parcelas = useConvenioParcelas(convenioId, false, { page: 1, per_page: 200 });
  const updateConvenio = useUpdateConvenio();
  const createParcela = useCreateParcela();
  const updateParcela = useUpdateParcela();
  const deleteParcela = useDeleteParcela();
  const patchPagamento = usePatchParcelaPagamento();
  const municipios = useMunicipios({ per_page: 200 });
  const orgaos = useOrgaos({ per_page: 200 });

  if (!convenio.data) {
    return <p className="text-sm text-muted-foreground">Carregando convenio...</p>;
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Editar convenio {convenio.data.numero_convenio || convenio.data.id}</h3>
        <Button variant="outline" asChild>
          <AppLink to={`/convenios/${convenioId}`}>Voltar ao detalhe</AppLink>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Dados do convenio</CardTitle>
        </CardHeader>

        <Tabs defaultValue="geral">
          <TabsList>
            <TabsTrigger value="geral">Informacoes basicas</TabsTrigger>
            <TabsTrigger value="parcelas">Parcelas</TabsTrigger>
          </TabsList>

          <TabsContent value="geral" className="mt-4">
            <ConvenioForm
              initialValue={convenio.data}
              municipios={municipios.data?.items ?? []}
              orgaos={orgaos.data?.items ?? []}
              loading={updateConvenio.isPending}
              onSubmit={async (payload) => {
                await updateConvenio.mutateAsync({ id: convenioId, payload });
                publishToast({ title: "Convenio atualizado", variant: "success" });
                navigate(`/convenios/${convenioId}`);
              }}
            />
          </TabsContent>

          <TabsContent value="parcelas" className="mt-4 space-y-3">
            <div className="flex justify-end">
              <Button size="sm" onClick={() => setParcelaCreate(true)}>
                <Plus className="mr-1.5 h-4 w-4" />
                Nova parcela
              </Button>
            </div>

            <div className="overflow-x-auto rounded border">
              <Table>
                <thead>
                  <tr>
                    <Th>#</Th>
                    <Th>Status</Th>
                    <Th>Previsto</Th>
                    <Th>Pago</Th>
                    <Th>Data pagamento</Th>
                    <Th>Acoes</Th>
                  </tr>
                </thead>
                <tbody>
                  {(parcelas.data?.items ?? []).map((parcela) => (
                    <tr key={parcela.id}>
                      <Td>{parcela.numero ?? "-"}</Td>
                      <Td>{parcela.situacao ?? "-"}</Td>
                      <Td><Money value={parcela.valor_previsto} /></Td>
                      <Td><Money value={parcela.valor_pago} /></Td>
                      <Td><DatePt value={parcela.data_pagamento} /></Td>
                      <Td>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setParcelaEdit(parcela)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setParcelaPagamento(parcela)}
                          >
                            Pagamento
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-destructive hover:text-destructive"
                            onClick={async () => {
                              if (!confirm("Remover esta parcela?")) return;
                              await deleteParcela.mutateAsync({ id: parcela.id, convenioId });
                              publishToast({ title: "Parcela removida", variant: "success" });
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </Td>
                    </tr>
                  ))}
                  {(parcelas.data?.items ?? []).length === 0 ? (
                    <tr>
                      <Td colSpan={6} className="text-center text-muted-foreground">
                        Nenhuma parcela. Clique em "Nova parcela" para adicionar.
                      </Td>
                    </tr>
                  ) : null}
                </tbody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </Card>

      <ParcelaFormDialog
        convenioId={convenioId}
        parcela={parcelaEdit}
        open={Boolean(parcelaEdit)}
        onClose={() => setParcelaEdit(undefined)}
        isCreate={false}
        onSubmit={async (payload) => {
          if (!parcelaEdit) return;
          await updateParcela.mutateAsync({ id: parcelaEdit.id, payload });
          publishToast({ title: "Parcela atualizada", variant: "success" });
          setParcelaEdit(undefined);
        }}
      />

      <ParcelaFormDialog
        convenioId={convenioId}
        open={parcelaCreate}
        onClose={() => setParcelaCreate(false)}
        isCreate
        onSubmit={async (payload) => {
          await createParcela.mutateAsync(payload);
          publishToast({ title: "Parcela criada", variant: "success" });
          setParcelaCreate(false);
        }}
      />

      <ParcelaPagamentoDialog
        open={Boolean(parcelaPagamento)}
        parcela={parcelaPagamento}
        onClose={() => setParcelaPagamento(undefined)}
        onSubmit={async (payload) => {
          if (!parcelaPagamento) return;
          await patchPagamento.mutateAsync({ id: parcelaPagamento.id, payload });
          publishToast({ title: "Pagamento atualizado", variant: "success" });
          setParcelaPagamento(undefined);
        }}
      />
    </section>
  );
}
