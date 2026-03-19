import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Convenio, Municipio, Orgao } from "@/api/types";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

function PlanoInternoAddInput({ onAdd }: { onAdd: (codigo: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <div className="flex gap-1">
      <Input
        className="w-32"
        placeholder="Codigo PI"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onAdd(value);
            setValue("");
          }
        }}
      />
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => {
          onAdd(value);
          setValue("");
        }}
      >
        Adicionar
      </Button>
    </div>
  );
}

const convenioSchema = z.object({
  orgao_id: z.coerce.number().optional().or(z.nan().transform(() => undefined)),
  municipio_id: z.coerce.number().optional().or(z.nan().transform(() => undefined)),
  numero_convenio: z.string().optional(),
  planos_internos: z.array(z.string().max(32)).optional(),
  convenente_nome: z.string().optional(),
  grupo_despesa: z.string().optional(),
  objeto: z.string().optional(),
  data_inicio: z.string().optional(),
  data_fim: z.string().optional(),
  valor_orgao: z.coerce.number().min(0).optional().or(z.nan().transform(() => undefined)),
  valor_contrapartida: z.coerce.number().min(0).optional().or(z.nan().transform(() => undefined)),
  valor_aditivo: z.coerce.number().min(0).optional().or(z.nan().transform(() => undefined)),
  valor_total_informado: z.coerce.number().min(0).optional().or(z.nan().transform(() => undefined)),
  valor_total_calculado: z.coerce.number().min(0).optional().or(z.nan().transform(() => undefined))
});

type ConvenioFormValues = z.infer<typeof convenioSchema>;

export function ConvenioForm({
  initialValue,
  municipios,
  orgaos,
  onSubmit,
  loading
}: {
  initialValue?: Convenio;
  municipios: Municipio[];
  orgaos: Orgao[];
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
  loading?: boolean;
}) {
  const form = useForm<ConvenioFormValues>({
    resolver: zodResolver(convenioSchema),
    values: {
      orgao_id: initialValue?.orgao_id ?? undefined,
      municipio_id: initialValue?.municipio_id ?? undefined,
      numero_convenio: initialValue?.numero_convenio || "",
      planos_internos: (initialValue?.planos_internos ?? initialValue?.planos_internos_detalhes?.map((p) => p.codigo) ?? (initialValue?.plano_interno ? [initialValue.plano_interno] : [])) as string[],
      convenente_nome: initialValue?.convenente_nome || "",
      grupo_despesa: initialValue?.grupo_despesa || "",
      objeto: initialValue?.objeto || "",
      data_inicio: initialValue?.data_inicio || "",
      data_fim: initialValue?.data_fim || "",
      valor_orgao: initialValue?.valor_orgao ? Number(initialValue.valor_orgao) : undefined,
      valor_contrapartida: initialValue?.valor_contrapartida ? Number(initialValue.valor_contrapartida) : undefined,
      valor_aditivo: initialValue?.valor_aditivo ? Number(initialValue.valor_aditivo) : undefined,
      valor_total_informado: initialValue?.valor_total_informado ? Number(initialValue.valor_total_informado) : undefined,
      valor_total_calculado: initialValue?.valor_total_calculado ? Number(initialValue.valor_total_calculado) : undefined
    }
  });

  return (
    <form
      className="grid gap-3"
      onSubmit={form.handleSubmit(async (values) => {
        const { planos_internos, ...rest } = values;
        const payload: Record<string, unknown> = Object.fromEntries(
          Object.entries(rest).map(([key, value]) => [key, value === "" ? null : value])
        );
        if (planos_internos && planos_internos.length > 0) {
          payload.planos_internos = planos_internos.filter(Boolean);
        }
        await onSubmit(payload);
      })}
    >
      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium">Numero convenio</label>
          <Input {...form.register("numero_convenio")} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Planos internos</label>
          <div className="flex flex-wrap gap-2">
            {(form.watch("planos_internos") ?? []).map((codigo, idx) => (
              <span key={idx} className="inline-flex items-center gap-1 rounded border bg-muted/50 px-2 py-1 text-sm">
                {codigo}
                <button
                  type="button"
                  className="rounded p-0.5 hover:bg-destructive/20"
                  onClick={() => {
                    const current = form.getValues("planos_internos") ?? [];
                    form.setValue(
                      "planos_internos",
                      current.filter((_, i) => i !== idx)
                    );
                  }}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            <PlanoInternoAddInput
              onAdd={(codigo) => {
                const trimmed = codigo.trim().toUpperCase();
                if (!trimmed) return;
                const current = form.getValues("planos_internos") ?? [];
                if (current.includes(trimmed)) return;
                form.setValue("planos_internos", [...current, trimmed]);
              }}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">Orgao</label>
          <NativeSelect {...form.register("orgao_id", { valueAsNumber: true })}>
            <option value="">Selecione</option>
            {orgaos.map((orgao) => (
              <option key={orgao.id} value={orgao.id}>
                {orgao.sigla || orgao.nome || `Orgao ${orgao.id}`}
              </option>
            ))}
          </NativeSelect>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">Municipio</label>
          <NativeSelect {...form.register("municipio_id", { valueAsNumber: true })}>
            <option value="">Selecione</option>
            {municipios.map((municipio) => (
              <option key={municipio.id} value={municipio.id}>
                {municipio.nome}
              </option>
            ))}
          </NativeSelect>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">Convenente nome</label>
          <Input {...form.register("convenente_nome")} />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">Data inicio</label>
          <Input type="date" {...form.register("data_inicio")} />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">Data fim</label>
          <Input type="date" {...form.register("data_fim")} />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">Grupo despesa</label>
          <Input {...form.register("grupo_despesa")} />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium">Objeto</label>
        <Textarea rows={4} {...form.register("objeto")} />
      </div>

      <div className="grid gap-3 md:grid-cols-5">
        <div>
          <label className="mb-1 block text-xs font-medium">Valor orgao</label>
          <Input type="number" min={0} step="0.01" {...form.register("valor_orgao", { valueAsNumber: true })} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Contrapartida</label>
          <Input
            type="number"
            min={0}
            step="0.01"
            {...form.register("valor_contrapartida", { valueAsNumber: true })}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Aditivo</label>
          <Input type="number" min={0} step="0.01" {...form.register("valor_aditivo", { valueAsNumber: true })} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Total informado</label>
          <Input
            type="number"
            min={0}
            step="0.01"
            {...form.register("valor_total_informado", { valueAsNumber: true })}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Total calculado</label>
          <Input
            type="number"
            min={0}
            step="0.01"
            {...form.register("valor_total_calculado", { valueAsNumber: true })}
          />
        </div>
      </div>

      <div className="mt-2 flex justify-end">
        <Button type="submit" disabled={loading}>
          {loading ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  );
}
