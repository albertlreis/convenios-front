import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useMunicipio, useMunicipioConvenios, useMandatosVigentesMunicipio } from "@/api/hooks/municipios";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/table";
import { BadgeList } from "@/components/common/BadgeList";
import { Money } from "@/components/common/Money";
import { formatInteger } from "@/utils/format";

export function MunicipioDetailPage() {
  const params = useParams();
  const municipioId = Number(params.id);

  const municipio = useMunicipio(municipioId);
  const mandatosVigentes = useMandatosVigentesMunicipio(municipioId);
  const convenios = useMunicipioConvenios(municipioId);

  const demografiaAtual = useMemo(() => {
    const demografias = municipio.data?.demografias ?? [];
    return demografias.reduce(
      (acc, current) => (current.ano_ref > acc.ano_ref ? current : acc),
      { ano_ref: 0, populacao: 0, eleitores: 0 }
    );
  }, [municipio.data?.demografias]);

  if (!municipio.data) {
    return <p className="text-sm text-muted-foreground">Carregando municipio...</p>;
  }

  return (
    <section className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{municipio.data.nome}</CardTitle>
        </CardHeader>

        <div className="grid gap-2 text-sm md:grid-cols-3">
          <div>
            <p className="text-muted-foreground">UF</p>
            <p>{municipio.data.uf}</p>
          </div>
          <div>
            <p className="text-muted-foreground">IBGE</p>
            <p>{municipio.data.codigo_ibge || "-"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Regiao</p>
            <p>{municipio.data.regiao_integracao?.descricao || "-"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Populacao (ultimo ano)</p>
            <p>{formatInteger(demografiaAtual.populacao ?? 0)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Eleitores (ultimo ano)</p>
            <p>{formatInteger(demografiaAtual.eleitores ?? 0)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Ano de referencia</p>
            <p>{demografiaAtual.ano_ref || 0}</p>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Mandatos vigentes hoje</CardTitle>
        </CardHeader>

        {mandatosVigentes.data?.todo ? (
          <p className="mb-2 text-xs text-amber-700">{mandatosVigentes.data.todo}</p>
        ) : null}

        <Table>
          <thead>
            <tr>
              <Th>Prefeito</Th>
              <Th>Partido</Th>
              <Th>Situacao</Th>
              <Th>Mandato</Th>
              <Th>Periodo</Th>
            </tr>
          </thead>
          <tbody>
            {(mandatosVigentes.data?.items ?? []).map((mandato) => (
              <tr key={mandato.id}>
                <Td>{mandato.prefeito?.nome_completo || "-"}</Td>
                <Td>
                  <BadgeList values={[mandato.partido?.sigla || "Sem partido"]} />
                </Td>
                <Td>{mandato.situacao || "-"}</Td>
                <Td>{mandato.mandato_consecutivo || "-"}</Td>
                <Td>
                  {mandato.inicio || "-"} ate {mandato.fim || "-"}
                </Td>
              </tr>
            ))}
            {(mandatosVigentes.data?.items ?? []).length === 0 ? (
              <tr>
                <Td colSpan={5} className="text-center text-muted-foreground">
                  Nenhum mandato vigente.
                </Td>
              </tr>
            ) : null}
          </tbody>
        </Table>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Convenios do municipio</CardTitle>
        </CardHeader>
        <Table>
          <thead>
            <tr>
              <Th>Codigo</Th>
              <Th>Orgao</Th>
              <Th>Valor em aberto</Th>
            </tr>
          </thead>
          <tbody>
            {(convenios.data?.items ?? []).map((convenio) => (
              <tr key={convenio.id}>
                <Td>
                  <Link to={`/convenios/${convenio.id}`} className="text-primary hover:underline">
                    {convenio.codigo || "-"}
                  </Link>
                </Td>
                <Td>{convenio.orgao?.sigla || convenio.orgao?.nome || "-"}</Td>
                <Td>
                  <Money value={convenio.parcelas_agg?.valor_em_aberto_total ?? 0} />
                </Td>
              </tr>
            ))}
            {(convenios.data?.items ?? []).length === 0 ? (
              <tr>
                <Td colSpan={3} className="text-center text-muted-foreground">
                  Nenhum convenio encontrado.
                </Td>
              </tr>
            ) : null}
          </tbody>
        </Table>
      </Card>
    </section>
  );
}