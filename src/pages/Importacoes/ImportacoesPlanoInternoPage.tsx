import { useMemo, useState } from "react";
import {
  useConfirmPlanoInternoImport,
  useConvenioImport,
  useImportConveniosHistory,
  useUploadPlanoInternoImport
} from "@/api/hooks/imports";
import type {
  ConvenioImportData,
  ConvenioImportPendingItem,
  ConvenioImportResumoPi,
  ConvenioImportResumoPiConfirmacao
} from "@/api/types";
import { publishToast } from "@/app/toastBus";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, Td, Th } from "@/components/ui/table";

function StatusBadge({ status }: { status: string }) {
  const color =
    status === "confirmed"
      ? "bg-green-100 text-green-800"
      : status === "processing"
      ? "bg-amber-100 text-amber-800"
      : "bg-slate-100 text-slate-800";

  return <span className={`rounded px-2 py-1 text-xs font-semibold ${color}`}>{status}</span>;
}

function metricValue(value: unknown): string {
  if (typeof value === "number") {
    return String(value);
  }
  if (typeof value === "string") {
    return value;
  }
  return "-";
}

function getResumo(importData?: ConvenioImportData): ConvenioImportResumoPi {
  return (importData?.resumo ?? {}) as ConvenioImportResumoPi;
}

function getConfirmacao(importData?: ConvenioImportData): ConvenioImportResumoPiConfirmacao {
  return getResumo(importData).confirmacao_pi_por_orgao ?? {};
}

function PendingTable({
  rows,
  reasonFilter,
  onReasonFilterChange,
  search,
  onSearchChange
}: {
  rows: ConvenioImportPendingItem[];
  reasonFilter: string;
  onReasonFilterChange: (value: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
}) {
  const reasonOptions = useMemo(() => {
    return Array.from(new Set(rows.map((item) => item.reason))).sort((a, b) => a.localeCompare(b));
  }, [rows]);

  const reasonCounters = useMemo(() => {
    const counters: Record<string, number> = {};
    rows.forEach((item) => {
      counters[item.reason] = (counters[item.reason] ?? 0) + 1;
    });
    return counters;
  }, [rows]);

  const filteredRows = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return rows.filter((item) => {
      const byReason = reasonFilter === "todos" || item.reason === reasonFilter;
      if (!byReason) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      const payloadText = JSON.stringify(item.payload ?? {}).toLowerCase();
      const haystack = [
        item.source_sheet,
        item.reason,
        item.reference_key ?? "",
        String(item.source_row_number ?? ""),
        payloadText
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalizedSearch);
    });
  }, [rows, reasonFilter, search]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pendencias</CardTitle>
      </CardHeader>
      <div className="grid gap-3 px-4 pb-4 md:grid-cols-[240px_1fr]">
        <NativeSelect value={reasonFilter} onChange={(event) => onReasonFilterChange(event.target.value)}>
          <option value="todos">Todos os motivos</option>
          {reasonOptions.map((reason) => (
            <option key={reason} value={reason}>
              {reason}
            </option>
          ))}
        </NativeSelect>
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Buscar por motivo, referencia ou payload"
        />
      </div>
      <div className="flex flex-wrap gap-2 px-4 pb-4">
        {reasonOptions.map((reason) => (
          <button
            key={reason}
            type="button"
            className={`rounded px-2 py-1 text-xs ${reasonFilter === reason ? "bg-primary text-primary-foreground" : "bg-muted"}`}
            onClick={() => onReasonFilterChange(reason)}
          >
            {reason} ({reasonCounters[reason] ?? 0})
          </button>
        ))}
      </div>
      <div className="overflow-x-auto">
        <Table>
          <thead>
            <tr>
              <Th>Aba</Th>
              <Th>Linha</Th>
              <Th>Referencia</Th>
              <Th>Motivo</Th>
              <Th>Payload</Th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.length === 0 ? (
              <tr>
                <Td colSpan={5} className="text-muted-foreground">
                  Sem pendencias para os filtros aplicados.
                </Td>
              </tr>
            ) : (
              filteredRows.map((row) => (
                <tr key={row.id}>
                  <Td>{row.source_sheet}</Td>
                  <Td>{row.source_row_number ?? "-"}</Td>
                  <Td>{row.reference_key ?? "-"}</Td>
                  <Td>{row.reason}</Td>
                  <Td>
                    <details>
                      <summary className="cursor-pointer text-xs text-primary">Ver payload</summary>
                      <pre className="mt-2 max-w-[420px] overflow-auto whitespace-pre-wrap break-all text-xs">
                        {JSON.stringify(row.payload ?? {}, null, 2)}
                      </pre>
                    </details>
                  </Td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </div>
    </Card>
  );
}

export function ImportacoesPlanoInternoPage() {
  const [file, setFile] = useState<File | null>(null);
  const [sync, setSync] = useState(true);
  const [selectedImportId, setSelectedImportId] = useState<number | undefined>(undefined);
  const [reasonFilter, setReasonFilter] = useState("todos");
  const [pendingSearch, setPendingSearch] = useState("");

  const history = useImportConveniosHistory();
  const selectedImport = useConvenioImport(selectedImportId);
  const uploadMutation = useUploadPlanoInternoImport();
  const confirmMutation = useConfirmPlanoInternoImport();

  const current = selectedImport.data;
  const resumo = getResumo(current);
  const confirmacao = getConfirmacao(current);

  const imports = useMemo(
    () => (history.data ?? []).filter((item) => ((item.resumo ?? {}) as ConvenioImportResumoPi).tipo === "plano_interno_por_orgao"),
    [history.data]
  );

  const conveniosNaoEncontradosLista = useMemo(() => {
    const topLevel = resumo.convenios_nao_encontrados_lista ?? [];
    const nested = confirmacao.convenios_nao_encontrados_lista ?? [];
    return Array.from(new Set([...topLevel, ...nested]));
  }, [resumo, confirmacao]);

  const pendencias = current?.preview?.pending_items ?? [];

  const pendingConveniosNaoEncontrados = useMemo(
    () => pendencias.filter((item) => item.reason === "convenio_nao_encontrado"),
    [pendencias]
  );

  const parseSheetFound = resumo.sheets?.plano_interno?.encontrada ?? false;
  const totalNaoEncontrados = resumo.convenios_nao_encontrados_total ?? confirmacao.convenios_nao_encontrados_total ?? 0;

  const handleCopyNotFoundList = async () => {
    const text = conveniosNaoEncontradosLista.join("\n");
    if (!text) {
      publishToast({ title: "Nada para copiar", description: "Nao ha convenios nao encontrados.", variant: "default" });
      return;
    }

    await navigator.clipboard.writeText(text);
    publishToast({ title: "Lista copiada", description: "Convênios não encontrados copiados para a area de transferencia.", variant: "success" });
  };

  const handleDownloadNotFoundCsv = () => {
    if (!conveniosNaoEncontradosLista.length) {
      publishToast({ title: "Nada para exportar", description: "Nao ha convenios nao encontrados.", variant: "default" });
      return;
    }

    const header = "numero_convenio";
    const body = conveniosNaoEncontradosLista
      .map((numero) => `"${String(numero).replace(/"/g, '""')}"`)
      .join("\n");
    const blob = new Blob([`${header}\n${body}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "convenios-nao-encontrados.csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-4">
      <h3 className="text-lg font-semibold">Atualizacao de Plano Interno (PI) por orgao</h3>

      <Card>
        <CardHeader>
          <CardTitle>Etapa A: Upload da planilha</CardTitle>
        </CardHeader>
        <div className="grid gap-3 px-4 pb-4 md:grid-cols-[1fr_auto]">
          <Input type="file" accept=".xlsx" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
          <Button
            disabled={!file || uploadMutation.isPending}
            onClick={async () => {
              if (!file) {
                return;
              }

              const imported = await uploadMutation.mutateAsync(file);
              setSelectedImportId(imported.id);
              publishToast({
                title: "Upload concluido",
                description: `Importacao PI #${imported.id} pronta para confirmacao.`,
                variant: "success"
              });
            }}
          >
            {uploadMutation.isPending ? "Enviando..." : "Enviar planilha"}
          </Button>
        </div>
      </Card>

      {selectedImportId ? (
        <Card>
          <CardHeader>
            <CardTitle>Resumo do Parse (Importacao #{selectedImportId})</CardTitle>
          </CardHeader>
          <div className="grid gap-2 px-4 pb-4 md:grid-cols-4">
            <div className="rounded border p-3">
              <p className="text-xs text-muted-foreground">Status</p>
              <p className="mt-1">
                <StatusBadge status={current?.status ?? "carregando"} />
              </p>
            </div>
            <div className="rounded border p-3">
              <p className="text-xs text-muted-foreground">PI rows lidas</p>
              <p className="text-2xl font-semibold">{metricValue(current?.total_pi_rows)}</p>
            </div>
            <div className="rounded border p-3">
              <p className="text-xs text-muted-foreground">Issues no parse</p>
              <p className="text-2xl font-semibold">{metricValue(current?.total_issues)}</p>
            </div>
            <div className="rounded border p-3">
              <p className="text-xs text-muted-foreground">Aba plano_interno encontrada</p>
              <p className="text-2xl font-semibold">{parseSheetFound ? "Sim" : "Nao"}</p>
            </div>
          </div>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Etapa B: Confirmar atualizacao</CardTitle>
        </CardHeader>
        <div className="space-y-4 px-4 pb-4">
          <label className="flex items-center gap-3 text-sm">
            <Switch checked={sync} onCheckedChange={setSync} />
            Sincronizar (remover PIs nao presentes na planilha)
          </label>
          <Button
            disabled={!selectedImportId || confirmMutation.isPending}
            onClick={async () => {
              if (!selectedImportId) {
                return;
              }
              const confirmed = await confirmMutation.mutateAsync({
                importId: selectedImportId,
                sync
              });
              setSelectedImportId(confirmed.id);
              publishToast({
                title: "Atualizacao concluida",
                description: `Importacao PI #${confirmed.id} confirmada.`,
                variant: "success"
              });
            }}
          >
            {confirmMutation.isPending ? "Confirmando..." : "Confirmar atualizacao"}
          </Button>
        </div>
      </Card>

      {current ? (
        <Card>
          <CardHeader>
            <CardTitle>Resultado da Importacao</CardTitle>
          </CardHeader>
          <div className="grid gap-2 px-4 pb-4 md:grid-cols-3">
            <div className="rounded border p-3">
              <p className="text-xs text-muted-foreground">PI rows lidas</p>
              <p className="text-2xl font-semibold">{metricValue(current.total_pi_rows)}</p>
            </div>
            <div className="rounded border p-3">
              <p className="text-xs text-muted-foreground">Processadas</p>
              <p className="text-2xl font-semibold">{metricValue(confirmacao.linhas_processadas ?? current.total_processados)}</p>
            </div>
            <div className="rounded border p-3">
              <p className="text-xs text-muted-foreground">Pendencias</p>
              <p className="text-2xl font-semibold">{metricValue(current.total_pendencias)}</p>
            </div>
            <div className="rounded border p-3">
              <p className="text-xs text-muted-foreground">PI inseridos/upsert</p>
              <p className="text-2xl font-semibold">{metricValue(confirmacao.pi_upsert_rows_total)}</p>
            </div>
            <div className="rounded border p-3">
              <p className="text-xs text-muted-foreground">PI removidos</p>
              <p className="text-2xl font-semibold">{metricValue(confirmacao.pi_removidos_total)}</p>
            </div>
            <div className="rounded border p-3">
              <p className="text-xs text-muted-foreground">Convenios afetados</p>
              <p className="text-2xl font-semibold">{metricValue(confirmacao.convenios_resolvidos_total ?? confirmacao.convenios_tocados_total)}</p>
            </div>
          </div>
        </Card>
      ) : null}

      {current ? (
        <Card className="border-amber-300 bg-amber-50/50">
          <CardHeader>
            <CardTitle>Convenios nao encontrados</CardTitle>
          </CardHeader>
          <div className="space-y-3 px-4 pb-4">
            <p className="text-sm">
              Total: <strong>{totalNaoEncontrados}</strong>
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleCopyNotFoundList}>
                Copiar lista
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownloadNotFoundCsv}>
                Baixar CSV
              </Button>
            </div>
            <div className="rounded border bg-card p-3">
              <p className="mb-2 text-xs text-muted-foreground">Lista (limitada pelo backend)</p>
              <div className="flex flex-wrap gap-2">
                {conveniosNaoEncontradosLista.length === 0 ? (
                  <span className="text-sm text-muted-foreground">Nenhum convenio nao encontrado.</span>
                ) : (
                  conveniosNaoEncontradosLista.map((numero) => (
                    <span key={numero} className="rounded bg-muted px-2 py-1 text-xs">
                      {numero}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        </Card>
      ) : null}

      {pendingConveniosNaoEncontrados.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Pendencias: convenio_nao_encontrado</CardTitle>
          </CardHeader>
          <div className="px-4 pb-2">
            <Button size="sm" variant="outline" onClick={() => setReasonFilter("convenio_nao_encontrado")}>
              Filtrar tabela geral por convenio_nao_encontrado
            </Button>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <thead>
                <tr>
                  <Th>Linha</Th>
                  <Th>Orgao</Th>
                  <Th>Numero convenio</Th>
                  <Th>Plano interno</Th>
                </tr>
              </thead>
              <tbody>
                {pendingConveniosNaoEncontrados.map((row) => (
                  <tr key={row.id}>
                    <Td>{row.source_row_number ?? "-"}</Td>
                    <Td>{String(row.payload?.orgao ?? "-")}</Td>
                    <Td>{String(row.payload?.numero_convenio ?? row.reference_key ?? "-")}</Td>
                    <Td>{String(row.payload?.plano_interno ?? "-")}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card>
      ) : null}

      {current ? (
        <PendingTable
          rows={pendencias}
          reasonFilter={reasonFilter}
          onReasonFilterChange={setReasonFilter}
          search={pendingSearch}
          onSearchChange={setPendingSearch}
        />
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Historico (PI por orgao)</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <thead>
              <tr>
                <Th>ID</Th>
                <Th>Arquivo</Th>
                <Th>Status</Th>
                <Th>Rows PI</Th>
                <Th>Pendencias</Th>
                <Th>Acoes</Th>
              </tr>
            </thead>
            <tbody>
              {imports.length === 0 ? (
                <tr>
                  <Td colSpan={6} className="text-muted-foreground">
                    Sem importacoes PI.
                  </Td>
                </tr>
              ) : (
                imports.map((item) => (
                  <tr key={item.id}>
                    <Td>{item.id}</Td>
                    <Td>{item.arquivo_nome}</Td>
                    <Td>
                      <StatusBadge status={item.status} />
                    </Td>
                    <Td>{item.total_pi_rows}</Td>
                    <Td>{item.total_pendencias}</Td>
                    <Td>
                      <Button size="sm" variant="outline" onClick={() => setSelectedImportId(item.id)}>
                        Ver detalhe
                      </Button>
                    </Td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </div>
      </Card>
    </section>
  );
}
