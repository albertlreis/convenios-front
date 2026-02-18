import { useConvenios } from "@/api/hooks/convenios";
import {
  useIndicadorEleitoresAtendidos,
  useIndicadorEleitoresPorRegiao,
  useIndicadorPopulacaoAtendida,
  useIndicadorPopulacaoPorRegiao,
  useIndicadorQuantidadeComParcelasEmAberto,
  useIndicadorValoresEmAberto
} from "@/api/hooks/indicadores";
import { AppLink } from "@/components/AppLink";
import { Money } from "@/components/common/Money";
import { SkeletonCard } from "@/components/common/SkeletonCard";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/table";
import { formatInteger } from "@/utils/format";

export function DashboardPage() {
  const qtdAberto = useIndicadorQuantidadeComParcelasEmAberto();
  const valoresAberto = useIndicadorValoresEmAberto();
  const populacaoAtendida = useIndicadorPopulacaoAtendida();
  const eleitoresAtendidos = useIndicadorEleitoresAtendidos();
  const populacaoRegiao = useIndicadorPopulacaoPorRegiao();
  const eleitoresRegiao = useIndicadorEleitoresPorRegiao();

  const topConvenios = useConvenios(
    { com_parcelas_em_aberto: true },
    {
      page: 1,
      per_page: 10,
      sort: "-valor_em_aberto"
    }
  );

  return (
    <section className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {qtdAberto.isLoading ? (
          <SkeletonCard />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Quantidade com parcelas em aberto</CardTitle>
            </CardHeader>
            <p className="text-2xl font-bold">{qtdAberto.data?.quantidade ?? 0}</p>
          </Card>
        )}

        {valoresAberto.isLoading ? (
          <SkeletonCard />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Valor em aberto total</CardTitle>
            </CardHeader>
            <p className="text-2xl font-bold">
              <Money value={valoresAberto.data?.valor_em_aberto_total ?? 0} />
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Previsto: <Money value={valoresAberto.data?.valor_previsto_total ?? 0} /> | Pago:{" "}
              <Money value={valoresAberto.data?.valor_pago_total ?? 0} />
            </p>
          </Card>
        )}

        {populacaoAtendida.isLoading ? (
          <SkeletonCard />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Populacao atendida</CardTitle>
            </CardHeader>
            <p className="text-2xl font-bold">{formatInteger(populacaoAtendida.data?.populacao_atendida ?? 0)}</p>
          </Card>
        )}

        {eleitoresAtendidos.isLoading ? (
          <SkeletonCard />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Eleitores atendidos</CardTitle>
            </CardHeader>
            <p className="text-2xl font-bold">{formatInteger(eleitoresAtendidos.data?.eleitores_atendidos ?? 0)}</p>
          </Card>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Populacao por regiao</CardTitle>
          </CardHeader>
          <Table>
            <thead>
              <tr>
                <Th>Regiao</Th>
                <Th>Populacao</Th>
              </tr>
            </thead>
            <tbody>
              {(populacaoRegiao.data ?? []).map((row) => (
                <tr key={row.regiao_id}>
                  <Td>{row.regiao_descricao}</Td>
                  <Td>{formatInteger(row.populacao)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Eleitores por regiao</CardTitle>
          </CardHeader>
          <Table>
            <thead>
              <tr>
                <Th>Regiao</Th>
                <Th>Eleitores</Th>
              </tr>
            </thead>
            <tbody>
              {(eleitoresRegiao.data ?? []).map((row) => (
                <tr key={row.regiao_id}>
                  <Td>{row.regiao_descricao}</Td>
                  <Td>{formatInteger(row.eleitores)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top 10 convenios com maior valor em aberto</CardTitle>
          <Button asChild variant="outline" size="sm">
            <AppLink to="/convenios?sort=-valor_em_aberto&com_parcelas_em_aberto=1">Ver lista completa</AppLink>
          </Button>
        </CardHeader>

        <Table>
          <thead>
            <tr>
              <Th>Numero</Th>
              <Th>Orgao</Th>
              <Th>Municipio</Th>
              <Th>Parcelas abertas</Th>
              <Th>Valor em aberto</Th>
            </tr>
          </thead>
          <tbody>
            {(topConvenios.data?.items ?? []).map((convenio) => (
              <tr key={convenio.id}>
                <Td>
                  <AppLink className="font-medium text-primary hover:underline" to={`/convenios/${convenio.id}`}>
                    {convenio.numero_convenio || "-"}
                  </AppLink>
                </Td>
                <Td>{convenio.orgao?.sigla || convenio.orgao?.nome || "-"}</Td>
                <Td>{convenio.municipio?.nome || "-"}</Td>
                <Td>{convenio.parcelas_agg?.parcelas_em_aberto ?? 0}</Td>
                <Td>
                  <Money value={convenio.parcelas_agg?.valor_em_aberto_total ?? 0} />
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </section>
  );
}
