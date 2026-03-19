import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Parcela } from "@/api/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const schema = z.object({
  numero: z.coerce.number().int().min(1).optional(),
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

export function ParcelaFormDialog({
  parcela,
  convenioId,
  open,
  onClose,
  onSubmit,
  isCreate
}: {
  parcela?: Parcela;
  convenioId: number;
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
  isCreate?: boolean;
}) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: {
      numero: parcela?.numero ? Number(parcela.numero) : 1,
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
          <DialogTitle>{isCreate ? "Nova parcela" : "Editar parcela"}</DialogTitle>
        </DialogHeader>

        <form
          className="grid gap-3"
          onSubmit={form.handleSubmit(async (values) => {
            const payload: Record<string, unknown> = Object.fromEntries(
              Object.entries(values).filter(([, v]) => v !== "" && v !== undefined)
            );
            if (isCreate) {
              payload.convenio_id = convenioId;
              if (payload.numero == null) {
                form.setError("numero", { message: "Numero e obrigatorio" });
                return;
              }
            }
            await onSubmit(payload);
            onClose();
          })}
        >
          {isCreate ? (
            <div>
              <label className="mb-1 block text-xs font-medium">Numero da parcela</label>
              <Input type="number" min={1} {...form.register("numero", { valueAsNumber: true })} />
            </div>
          ) : null}

          <div className="grid gap-3 md:grid-cols-2">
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
              <Input type="number" step="0.01" min={0} {...form.register("valor_previsto", { valueAsNumber: true })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Situacao</label>
              <NativeSelect {...form.register("situacao")}>
                <option value="">Auto</option>
                <option value="PREVISTA">PREVISTA</option>
                <option value="PAGA">PAGA</option>
                <option value="CANCELADA">CANCELADA</option>
              </NativeSelect>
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
              <Input type="number" step="0.01" min={0} {...form.register("valor_empenhado", { valueAsNumber: true })} />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Observacoes</label>
            <Textarea rows={3} {...form.register("observacoes")} />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">{isCreate ? "Criar" : "Salvar"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
