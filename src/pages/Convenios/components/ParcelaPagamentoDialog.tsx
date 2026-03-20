import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Parcela } from "@/api/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const schema = z.object({
  data_pagamento: z.string().optional(),
  valor_pago: z.coerce.number().min(0).optional().or(z.nan().transform(() => undefined)),
  valor_previsto: z.coerce.number().min(0).optional().or(z.nan().transform(() => undefined)),
  nota_empenho: z.string().max(50).optional(),
  data_ne: z.string().optional(),
  valor_empenhado: z.coerce.number().min(0).optional().or(z.nan().transform(() => undefined)),
  situacao: z.enum(["PREVISTA", "PAGA", "CANCELADA"]).optional(),
  observacoes: z.string().optional()
});

type FormValues = z.infer<typeof schema>;

export function ParcelaPagamentoDialog({
  parcela,
  open,
  onClose,
  onSubmit
}: {
  parcela?: Parcela;
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
}) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: {
      data_pagamento: parcela?.data_pagamento || "",
      valor_pago: parcela?.valor_pago ? Number(parcela.valor_pago) : undefined,
      valor_previsto: parcela?.valor_previsto ? Number(parcela.valor_previsto) : undefined,
      nota_empenho: parcela?.nota_empenho || "",
      data_ne: parcela?.data_ne || "",
      valor_empenhado: parcela?.valor_empenhado ? Number(parcela.valor_empenhado) : undefined,
      situacao: parcela?.situacao || undefined,
      observacoes: parcela?.observacoes || ""
    }
  });

  return (
    <Dialog open={open} onOpenChange={(next) => (!next ? onClose() : null)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Atualizar pagamento e empenho</DialogTitle>
        </DialogHeader>

        <form
          className="grid gap-3"
          onSubmit={form.handleSubmit(async (values) => {
            const payload = Object.fromEntries(
              Object.entries(values).filter(([, fieldValue]) => fieldValue !== "" && fieldValue !== undefined)
            );
            await onSubmit(payload);
            onClose();
          })}
        >
          <div className="grid gap-3 lg:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Data pagamento</label>
              <Input type="date" {...form.register("data_pagamento")} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Valor pago</label>
              <Input type="number" step="0.01" min={0} {...form.register("valor_pago", { valueAsNumber: true })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Valor previsto</label>
              <Input
                type="number"
                step="0.01"
                min={0}
                {...form.register("valor_previsto", { valueAsNumber: true })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Situacao</label>
              <SearchableSelect
                onValueChange={(nextValue) =>
                  form.setValue("situacao", (nextValue as "PREVISTA" | "PAGA" | "CANCELADA" | "") || undefined, {
                    shouldValidate: true
                  })
                }
                options={[
                  { value: "", label: "Auto" },
                  { value: "PREVISTA", label: "PREVISTA" },
                  { value: "PAGA", label: "PAGA" },
                  { value: "CANCELADA", label: "CANCELADA" }
                ]}
                searchPlaceholder="Pesquisar situação"
                title="Selecionar situação"
                value={form.watch("situacao") ?? ""}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Numero da NE</label>
              <Input {...form.register("nota_empenho")} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Data da NE</label>
              <Input type="date" {...form.register("data_ne")} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Valor empenhado</label>
              <Input
                type="number"
                step="0.01"
                min={0}
                {...form.register("valor_empenhado", { valueAsNumber: true })}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Observacoes</label>
            <Textarea rows={3} {...form.register("observacoes")} />
          </div>

          <div className="sticky bottom-0 z-10 w-full bg-card/95 pt-4 pb-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">Salvar</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
