import type { Parcela } from "@/api/types";
import { DatePt } from "@/components/common/DatePt";
import { Money } from "@/components/common/Money";
import { Button } from "@/components/ui/button";
import { Table, Td, Th } from "@/components/ui/table";

export function ParcelasTable({
  parcelas,
  onEditarPagamento
}: {
  parcelas: Parcela[];
  onEditarPagamento: (parcela: Parcela) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border bg-card">
      <Table>
        <thead>
          <tr>
            <Th>#</Th>
            <Th>Situacao</Th>
            <Th>Previsto</Th>
            <Th>Pago</Th>
            <Th>Data pagamento</Th>
            <Th>NE</Th>
            <Th>Valor empenhado</Th>
            <Th>Acoes</Th>
          </tr>
        </thead>
        <tbody>
          {parcelas.map((parcela) => (
            <tr key={parcela.id}>
              <Td>{parcela.numero ?? "-"}</Td>
              <Td>{parcela.situacao ?? "-"}</Td>
              <Td>
                <Money value={parcela.valor_previsto} />
              </Td>
              <Td>
                <Money value={parcela.valor_pago} />
              </Td>
              <Td>
                <DatePt value={parcela.data_pagamento} />
              </Td>
              <Td>
                <div className="text-xs">
                  <div>{parcela.nota_empenho || "-"}</div>
                  <div className="text-muted-foreground">
                    <DatePt value={parcela.data_ne} />
                  </div>
                </div>
              </Td>
              <Td>
                <Money value={parcela.valor_empenhado} />
              </Td>
              <Td>
                <Button size="sm" variant="outline" onClick={() => onEditarPagamento(parcela)}>
                  Editar pagamento
                </Button>
              </Td>
            </tr>
          ))}
          {parcelas.length === 0 ? (
            <tr>
              <Td colSpan={8} className="text-center text-muted-foreground">
                Nenhuma parcela encontrada.
              </Td>
            </tr>
          ) : null}
        </tbody>
      </Table>
    </div>
  );
}