import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { usePrefeito } from "@/api/hooks/prefeitos";
import { useMandatos } from "@/api/hooks/mandatos";
import { AppLink } from "@/components/AppLink";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/table";
import { DatePt } from "@/components/common/DatePt";

export function PrefeitoDetailPage() {
  const params = useParams();
  const prefeitoId = Number(params.id);

  const prefeito = usePrefeito(prefeitoId);
  const mandatos = useMandatos({ per_page: 500 });

  const mandatosPrefeito = useMemo(
    () => (mandatos.data?.items ?? []).filter((mandato) => mandato.prefeito_id === prefeitoId),
    [mandatos.data?.items, prefeitoId]
  );

  if (!prefeito.data) {
    return <p className="text-sm text-muted-foreground">Carregando prefeito...</p>;
  }

  return (
    <section className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{prefeito.data.nome_completo || "Prefeito"}</CardTitle>
        </CardHeader>
        <div className="grid gap-2 text-sm md:grid-cols-3">
          <div>
            <p className="text-muted-foreground">Nome de urna</p>
            <p>{prefeito.data.nome_urna || "-"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Nascimento</p>
            <p>
              <DatePt value={prefeito.data.dt_nascimento} />
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">ID legado</p>
            <p>{prefeito.data.legacy_id || "-"}</p>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Mandatos</CardTitle>
        </CardHeader>

        <Table>
          <thead>
            <tr>
              <Th>Municipio</Th>
              <Th>Partido</Th>
              <Th>Eleicao</Th>
              <Th>Periodo</Th>
            </tr>
          </thead>
          <tbody>
            {mandatosPrefeito.map((mandato) => (
              <tr key={mandato.id}>
                <Td>
                  {mandato.municipio?.id ? (
                    <AppLink className="text-primary hover:underline" to={`/municipios/${mandato.municipio.id}`}>
                      {mandato.municipio.nome}
                    </AppLink>
                  ) : (
                    "-"
                  )}
                </Td>
                <Td>{mandato.partido?.sigla || "-"}</Td>
                <Td>
                  {mandato.ano_eleicao || "-"} / turno {mandato.nr_turno || "-"}
                </Td>
                <Td>
                  {mandato.mandato_inicio || "-"} ate {mandato.mandato_fim || "-"}
                </Td>
              </tr>
            ))}
            {mandatosPrefeito.length === 0 ? (
              <tr>
                <Td colSpan={4} className="text-center text-muted-foreground">
                  Nenhum mandato encontrado.
                </Td>
              </tr>
            ) : null}
          </tbody>
        </Table>
      </Card>
    </section>
  );
}
