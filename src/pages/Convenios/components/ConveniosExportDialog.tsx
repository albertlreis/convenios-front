import { useEffect, useMemo, useState } from "react";
import { FileSpreadsheet } from "lucide-react";
import type { ConvenioExportColumnId, ConveniosExcelExportConfig } from "@/api/types";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export const DEFAULT_EXPORT_COLUMNS: ConvenioExportColumnId[] = [
  "orgao",
  "municipio",
  "numero_convenio",
  "objeto",
  "parcelas_total",
  "parcelas_pagas",
  "valor_total",
  "valor_pago",
  "valor_em_aberto"
];

const COLUMN_OPTIONS: Array<{ id: ConvenioExportColumnId; label: string; helper: string }> = [
  { id: "orgao", label: "Órgão", helper: "Sigla ou nome do órgão responsável." },
  { id: "municipio", label: "Município", helper: "Município beneficiado." },
  { id: "numero_convenio", label: "Nº Conv", helper: "Número oficial do convênio." },
  { id: "objeto", label: "Objeto", helper: "Descrição principal do convênio." },
  { id: "parcelas_total", label: "Parcelas", helper: "Quantidade total de parcelas." },
  { id: "parcelas_pagas", label: "Parcelas pagas", helper: "Quantidade de parcelas já quitadas." },
  { id: "valor_total", label: "Total convênio", helper: "Valor global do convênio." },
  { id: "valor_pago", label: "Total pago", helper: "Soma efetivamente paga." },
  { id: "valor_em_aberto", label: "Total aberto", helper: "Saldo em parcelas em aberto." },
  { id: "planos_internos", label: "PI", helper: "Planos internos vinculados." },
  { id: "situacao_financeira", label: "Situação financeira", helper: "Com parcelas em aberto ou encerrado." },
  { id: "convenente_nome", label: "Convenente", helper: "Nome do convenente." }
];

export function ConveniosExportDialog({
  open,
  loading = false,
  onOpenChange,
  onConfirm
}: {
  open: boolean;
  loading?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (config: ConveniosExcelExportConfig) => Promise<void>;
}) {
  const [selectedColumns, setSelectedColumns] = useState<ConvenioExportColumnId[]>(DEFAULT_EXPORT_COLUMNS);
  const [expandOpenParcelas, setExpandOpenParcelas] = useState(false);
  const [openParcelasLimit, setOpenParcelasLimit] = useState("3");

  useEffect(() => {
    if (!open) {
      return;
    }

    setSelectedColumns(DEFAULT_EXPORT_COLUMNS);
    setExpandOpenParcelas(false);
    setOpenParcelasLimit("3");
  }, [open]);

  const parsedLimit = useMemo(() => {
    const parsed = Number(openParcelasLimit);
    if (!Number.isFinite(parsed)) {
      return 0;
    }
    return Math.trunc(parsed);
  }, [openParcelasLimit]);

  const canSubmit = selectedColumns.length > 0 && (!expandOpenParcelas || parsedLimit > 0);

  function toggleColumn(columnId: ConvenioExportColumnId, checked: boolean) {
    setSelectedColumns((current) => {
      if (checked) {
        return current.includes(columnId) ? current : [...current, columnId];
      }
      return current.filter((item) => item !== columnId);
    });
  }

  async function handleConfirm() {
    if (!canSubmit) {
      return;
    }

    await onConfirm({
      columns: selectedColumns,
      expand_open_parcelas: expandOpenParcelas,
      open_parcelas_limit: expandOpenParcelas ? parsedLimit : undefined
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[920px]">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-muted/50 text-primary">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <DialogTitle>Configurar exportação Excel</DialogTitle>
              <p className="text-sm leading-6 text-muted-foreground">
                Escolha quais colunas da listagem serão exportadas e, se necessário, expanda parcelas em aberto em grupos de colunas.
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-5">
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">Colunas da planilha</h3>
                <p className="text-sm text-muted-foreground">A exportação respeitará exatamente as colunas selecionadas abaixo.</p>
              </div>
              <Button
                onClick={() => setSelectedColumns(COLUMN_OPTIONS.map((column) => column.id))}
                size="sm"
                type="button"
                variant="ghost"
              >
                Marcar todas
              </Button>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {COLUMN_OPTIONS.map((column) => {
                const checked = selectedColumns.includes(column.id);

                return (
                  <label
                    key={column.id}
                    className="flex items-start gap-3 rounded-xl border border-border px-4 py-3 transition hover:border-borderStrong hover:bg-muted/20"
                  >
                    <Checkbox checked={checked} onCheckedChange={(nextChecked) => toggleColumn(column.id, nextChecked === true)} />
                    <span className="space-y-1">
                      <span className="block text-sm font-medium text-foreground">{column.label}</span>
                      <span className="block text-sm leading-5 text-muted-foreground">{column.helper}</span>
                    </span>
                  </label>
                );
              })}
            </div>

            {selectedColumns.length === 0 ? (
              <p className="text-sm text-destructive">Selecione ao menos uma coluna para habilitar a exportação.</p>
            ) : null}
          </section>

          <section className="space-y-4 rounded-xl border border-border bg-muted/15 px-4 py-4">
            <label className="flex items-start gap-3">
              <Checkbox checked={expandOpenParcelas} onCheckedChange={(nextChecked) => setExpandOpenParcelas(nextChecked === true)} />
              <span className="space-y-1">
                <span className="block text-sm font-medium text-foreground">Incluir parcelas em aberto expandidas</span>
                <span className="block text-sm leading-5 text-muted-foreground">
                  Para cada convênio, a planilha criará grupos de colunas para parcelas em aberto, ordenadas pelo número da parcela.
                </span>
              </span>
            </label>

            <div className="grid gap-3 md:max-w-[280px]">
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Quantidade máxima de parcelas em aberto
                </label>
                <Input
                  disabled={!expandOpenParcelas}
                  min={1}
                  onChange={(event) => setOpenParcelasLimit(event.target.value)}
                  type="number"
                  value={openParcelasLimit}
                />
              </div>
              {expandOpenParcelas && parsedLimit <= 0 ? (
                <p className="text-sm text-destructive">Informe uma quantidade positiva de parcelas para expandir.</p>
              ) : null}
            </div>
          </section>

          <div className="flex flex-wrap justify-end gap-2">
            <Button onClick={() => onOpenChange(false)} type="button" variant="outline">
              Cancelar
            </Button>
            <Button disabled={!canSubmit || loading} onClick={() => void handleConfirm()} type="button">
              {loading ? "Preparando arquivo..." : "Baixar Excel"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
