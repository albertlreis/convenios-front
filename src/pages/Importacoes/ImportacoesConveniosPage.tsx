import { useMemo, useState } from "react";
import { useConfirmConvenioImport, useConvenioImport, useImportConveniosHistory, useUploadConvenioImport } from "@/api/hooks/imports";
import type { ConvenioImportData, ConvenioImportPendingItem, ConvenioImportRowPreview, ConvenioImportUploadResult } from "@/api/types";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/table";
import { publishToast } from "@/app/toastBus";

function formatIssue(issue: string | { type?: string; field?: string; message?: string }): string {
  if (typeof issue === "string") {
    return issue;
  }

  if (issue.message) {
    return issue.message;
  }

  if (issue.type && issue.field) {
    return `${issue.type}:${issue.field}`;
  }

  return issue.type ?? issue.field ?? "issue";
}

function StatusBadge({ status }: { status: string }) {
  const color =
    status === "confirmed"
      ? "bg-green-100 text-green-800"
      : status === "processing"
      ? "bg-amber-100 text-amber-800"
      : "bg-slate-100 text-slate-800";

  return <span className={`rounded px-2 py-1 text-xs font-semibold ${color}`}>{status}</span>;
}

function PreviewTable({ title, rows }: { title: string; rows: ConvenioImportRowPreview[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <div className="overflow-x-auto">
        <Table>
          <thead>
            <tr>
              <Th>Row</Th>
              <Th>Status</Th>
              <Th>Issues</Th>
              <Th>Dados</Th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <Td colSpan={4} className="text-muted-foreground">
                  Sem linhas.
                </Td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id}>
                  <Td>{row.row_number}</Td>
                  <Td>{row.status}</Td>
                  <Td>{row.issues?.map(formatIssue).join(", ") || "-"}</Td>
                  <Td>
                    <pre className="max-w-[520px] overflow-auto whitespace-pre-wrap break-all text-xs">
                      {JSON.stringify(row.normalized_data, null, 2)}
                    </pre>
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

function PendingTable({ rows }: { rows: ConvenioImportPendingItem[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Pendencias</CardTitle>
      </CardHeader>
      <div className="overflow-x-auto">
        <Table>
          <thead>
            <tr>
              <Th>ID</Th>
              <Th>Aba</Th>
              <Th>Linha</Th>
              <Th>Referencia</Th>
              <Th>Motivo</Th>
              <Th>Payload</Th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <Td colSpan={6} className="text-muted-foreground">
                  Sem pendencias.
                </Td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id}>
                  <Td>{row.id}</Td>
                  <Td>{row.source_sheet}</Td>
                  <Td>{row.source_row_number ?? "-"}</Td>
                  <Td>{row.reference_key ?? "-"}</Td>
                  <Td>{row.reason}</Td>
                  <Td>
                    <pre className="max-w-[420px] overflow-auto whitespace-pre-wrap break-all text-xs">
                      {JSON.stringify(row.payload ?? {}, null, 2)}
                    </pre>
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

export function ImportacoesConveniosPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [uploadResults, setUploadResults] = useState<ConvenioImportUploadResult[]>([]);
  const [selectedImportId, setSelectedImportId] = useState<number | undefined>(undefined);
  const [batchSize, setBatchSize] = useState("500");

  const history = useImportConveniosHistory();
  const selectedImport = useConvenioImport(selectedImportId);
  const uploadMutation = useUploadConvenioImport();
  const confirmMutation = useConfirmConvenioImport();

  const current = selectedImport.data;

  const imports = useMemo(() => history.data ?? [], [history.data]);

  return (
    <section className="space-y-4">
      <h3 className="text-lg font-semibold">Importacao de Convenios (XLSX)</h3>

      <Card>
        <CardHeader>
          <CardTitle>Upload</CardTitle>
        </CardHeader>
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <Input
            type="file"
            multiple
            accept=".xlsx"
            onChange={(event) => setFiles(Array.from(event.target.files ?? []))}
          />
          <Button
            disabled={files.length === 0 || uploadMutation.isPending}
            onClick={async () => {
              if (files.length === 0) {
                return;
              }
              const results = await uploadMutation.mutateAsync(files);
              setUploadResults(results);

              const firstSuccess = results.find((item) => item.status === "OK" && typeof item.import_id === "number");
              if (firstSuccess?.import_id) {
                setSelectedImportId(firstSuccess.import_id);
              }

              const okCount = results.filter((item) => item.status === "OK").length;
              const errorCount = results.length - okCount;
              publishToast({
                title: "Upload concluido",
                description: `${okCount} arquivo(s) OK, ${errorCount} com erro`,
                variant: errorCount > 0 ? "default" : "success"
              });
            }}
          >
            {uploadMutation.isPending ? "Enviando..." : "Enviar planilhas"}
          </Button>
          <Button
            variant="outline"
            disabled={!selectedImportId || confirmMutation.isPending}
            onClick={async () => {
              if (!selectedImportId) {
                return;
              }
              const confirmed = await confirmMutation.mutateAsync({
                importId: selectedImportId,
                batchSize: Number(batchSize) || 500
              });
              setSelectedImportId(confirmed.id);
              publishToast({ title: "Importacao confirmada", description: `Importacao #${confirmed.id}`, variant: "success" });
            }}
          >
            {confirmMutation.isPending ? "Confirmando..." : "Confirmar Importacao"}
          </Button>
        </div>
        {files.length > 0 ? (
          <div className="mt-3 space-y-1 text-xs text-muted-foreground">
            {files.map((selectedFile) => (
              <p key={`${selectedFile.name}-${selectedFile.size}`}>{selectedFile.name}</p>
            ))}
          </div>
        ) : null}
      </Card>

      {uploadResults.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Resultado do envio</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <thead>
                <tr>
                  <Th>Arquivo</Th>
                  <Th>Status</Th>
                  <Th>Rows</Th>
                  <Th>Pendencias</Th>
                  <Th>Erros</Th>
                  <Th>Acoes</Th>
                </tr>
              </thead>
              <tbody>
                {uploadResults.map((result, index) => (
                  <tr key={`${index}-${result.original_name}-${result.import_id ?? "erro"}`}>
                    <Td>{result.original_name}</Td>
                    <Td>{result.status}</Td>
                    <Td>
                      L:{result.rows.lista} | P:{result.rows.parcelas} | PI:{result.rows.plano_interno}
                    </Td>
                    <Td>{result.pendencias_count}</Td>
                    <Td>{result.errors.length > 0 ? result.errors.join(" | ") : "-"}</Td>
                    <Td>
                      {result.import_id ? (
                        <Button size="sm" variant="outline" onClick={() => setSelectedImportId(result.import_id ?? undefined)}>
                          Selecionar
                        </Button>
                      ) : (
                        "-"
                      )}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Historico</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <thead>
              <tr>
                <Th>ID</Th>
                <Th>Arquivo</Th>
                <Th>Status</Th>
                <Th>Lista</Th>
                <Th>Parcelas</Th>
                <Th>PI</Th>
                <Th>Pendencias</Th>
                <Th>Acoes</Th>
              </tr>
            </thead>
            <tbody>
              {imports.length === 0 ? (
                <tr>
                  <Td colSpan={8} className="text-muted-foreground">
                    Sem importacoes.
                  </Td>
                </tr>
              ) : (
                imports.map((item: ConvenioImportData) => (
                  <tr key={item.id}>
                    <Td>{item.id}</Td>
                    <Td>{item.arquivo_nome}</Td>
                    <Td>
                      <StatusBadge status={item.status} />
                    </Td>
                    <Td>{item.total_lista_rows}</Td>
                    <Td>{item.total_parcelas_rows}</Td>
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

      {selectedImportId ? (
        <Card>
          <CardHeader>
            <CardTitle>Detalhe da Importacao #{selectedImportId}</CardTitle>
          </CardHeader>
          <div className="grid gap-2 md:grid-cols-3">
            <div className="space-y-1 rounded border p-3">
              <p className="text-xs uppercase text-muted-foreground">Batch size</p>
              <Input type="number" min={50} max={2000} value={batchSize} onChange={(event) => setBatchSize(event.target.value)} />
            </div>
            <div className="space-y-1 rounded border p-3">
              <p className="text-xs uppercase text-muted-foreground">Processados</p>
              <p className="text-2xl font-semibold">{current?.total_processados ?? "-"}</p>
            </div>
            <div className="space-y-1 rounded border p-3">
              <p className="text-xs uppercase text-muted-foreground">Pendencias</p>
              <p className="text-2xl font-semibold">{current?.total_pendencias ?? "-"}</p>
            </div>
          </div>
        </Card>
      ) : null}

      {selectedImportId && selectedImport.isLoading ? <p>Carregando detalhe...</p> : null}

      {current?.preview ? (
        <div className="grid gap-4">
          <p className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            A coluna plano_interno na aba lista será ignorada. Os PIs válidos são lidos apenas da aba plano_interno.
          </p>
          <PreviewTable title="Aba Lista" rows={current.preview.lista_rows ?? []} />
          <PreviewTable title="Aba Parcelas" rows={current.preview.parcelas_rows ?? []} />
          <PreviewTable title="Aba Plano Interno" rows={current.preview.pi_rows ?? []} />
          <PendingTable rows={current.preview.pending_items ?? []} />
        </div>
      ) : null}
    </section>
  );
}
