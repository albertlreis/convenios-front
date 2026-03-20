import { useEffect, useMemo } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { CirclePlus, RotateCcw, Trash2 } from "lucide-react";
import type { Convenio, Municipio, Orgao, Parcela } from "@/api/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/utils/cn";

const convenioSchema = z.object({
  orgao_id: z.string().optional(),
  municipio_id: z.string().optional(),
  numero_convenio: z.string().optional(),
  ano_referencia: z.string().optional(),
  convenente_nome: z.string().optional(),
  grupo_despesa: z.string().optional(),
  objeto: z.string().optional(),
  data_inicio: z.string().optional(),
  data_fim: z.string().optional(),
  valor_orgao: z.string().optional(),
  valor_contrapartida: z.string().optional(),
  valor_aditivo: z.string().optional(),
  valor_total_informado: z.string().optional(),
  valor_total_calculado: z.string().optional(),
  planos_internos: z.array(
    z.object({
      codigo: z.string().optional()
    })
  ),
  parcelas: z.array(
    z.object({
      id: z.number().optional(),
      delete: z.boolean().optional(),
      numero: z.string().optional(),
      situacao: z.string().optional(),
      valor_previsto: z.string().optional(),
      valor_pago: z.string().optional(),
      data_pagamento: z.string().optional(),
      nota_empenho: z.string().optional(),
      data_ne: z.string().optional(),
      valor_empenhado: z.string().optional(),
      observacoes: z.string().optional()
    })
  )
});

type ConvenioFormValues = z.infer<typeof convenioSchema>;

const labelClassName = "mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground";

function toInputValue(value: string | number | null | undefined) {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value);
}

function toNumberOrNull(value?: string) {
  const normalized = value?.trim();
  if (!normalized) {
    return null;
  }

  const parsed = Number(normalized.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

function toIntegerOrNull(value?: string) {
  const parsed = toNumberOrNull(value);
  return parsed === null ? null : Math.trunc(parsed);
}

function normalizeInitialValue(initialValue?: Convenio): ConvenioFormValues {
  const planosInternos =
    initialValue?.planos_internos?.map((codigo) => ({ codigo })) ??
    (initialValue?.plano_interno ? [{ codigo: initialValue.plano_interno }] : []);

  const parcelas =
    initialValue?.parcelas?.map((parcela) => ({
      id: parcela.id,
      delete: false,
      numero: toInputValue(parcela.numero),
      situacao: parcela.situacao || "PREVISTA",
      valor_previsto: toInputValue(parcela.valor_previsto),
      valor_pago: toInputValue(parcela.valor_pago),
      data_pagamento: parcela.data_pagamento || "",
      nota_empenho: parcela.nota_empenho || "",
      data_ne: parcela.data_ne || "",
      valor_empenhado: toInputValue(parcela.valor_empenhado),
      observacoes: parcela.observacoes || ""
    })) ?? [];

  return {
    orgao_id: toInputValue(initialValue?.orgao_id),
    municipio_id: toInputValue(initialValue?.municipio_id),
    numero_convenio: initialValue?.numero_convenio || "",
    ano_referencia: toInputValue(initialValue?.ano_referencia),
    convenente_nome: initialValue?.convenente_nome || "",
    grupo_despesa: initialValue?.grupo_despesa || "",
    objeto: initialValue?.objeto || "",
    data_inicio: initialValue?.data_inicio || "",
    data_fim: initialValue?.data_fim || "",
    valor_orgao: toInputValue(initialValue?.valor_orgao),
    valor_contrapartida: toInputValue(initialValue?.valor_contrapartida),
    valor_aditivo: toInputValue(initialValue?.valor_aditivo),
    valor_total_informado: toInputValue(initialValue?.valor_total_informado),
    valor_total_calculado: toInputValue(initialValue?.valor_total_calculado),
    planos_internos: planosInternos.length ? planosInternos : [{ codigo: "" }],
    parcelas
  };
}

function buildPayload(values: ConvenioFormValues) {
  return {
    orgao_id: toIntegerOrNull(values.orgao_id),
    municipio_id: toIntegerOrNull(values.municipio_id),
    numero_convenio: values.numero_convenio?.trim() || null,
    ano_referencia: toIntegerOrNull(values.ano_referencia),
    convenente_nome: values.convenente_nome?.trim() || null,
    grupo_despesa: values.grupo_despesa?.trim() || null,
    objeto: values.objeto?.trim() || null,
    data_inicio: values.data_inicio || null,
    data_fim: values.data_fim || null,
    valor_orgao: toNumberOrNull(values.valor_orgao),
    valor_contrapartida: toNumberOrNull(values.valor_contrapartida),
    valor_aditivo: toNumberOrNull(values.valor_aditivo),
    valor_total_informado: toNumberOrNull(values.valor_total_informado),
    valor_total_calculado: toNumberOrNull(values.valor_total_calculado),
    planos_internos: values.planos_internos
      .map((item) => item.codigo?.trim()?.toUpperCase() || "")
      .filter(Boolean),
    parcelas: values.parcelas.map((parcela) => ({
      id: parcela.id,
      delete: Boolean(parcela.delete),
      numero: toIntegerOrNull(parcela.numero),
      situacao: parcela.situacao?.trim() || null,
      valor_previsto: toNumberOrNull(parcela.valor_previsto),
      valor_pago: toNumberOrNull(parcela.valor_pago),
      data_pagamento: parcela.data_pagamento || null,
      nota_empenho: parcela.nota_empenho?.trim() || null,
      data_ne: parcela.data_ne || null,
      valor_empenhado: toNumberOrNull(parcela.valor_empenhado),
      observacoes: parcela.observacoes?.trim() || null
    }))
  };
}

function createEmptyParcela(): ConvenioFormValues["parcelas"][number] {
  return {
    numero: "",
    situacao: "PREVISTA",
    valor_previsto: "",
    valor_pago: "",
    data_pagamento: "",
    nota_empenho: "",
    data_ne: "",
    valor_empenhado: "",
    observacoes: "",
    delete: false
  };
}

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
    defaultValues: normalizeInitialValue(initialValue)
  });

  const planosInternos = useFieldArray({
    control: form.control,
    name: "planos_internos"
  });
  const parcelas = useFieldArray({
    control: form.control,
    name: "parcelas"
  });

  useEffect(() => {
    form.reset(normalizeInitialValue(initialValue));
  }, [form, initialValue]);

  const orgaoOptions = useMemo(
    () => [
      { value: "", label: "Selecione" },
      ...orgaos.map((orgao) => ({
        value: String(orgao.id),
        label: orgao.sigla || orgao.nome || `Órgão ${orgao.id}`,
        keywords: orgao.nome || ""
      }))
    ],
    [orgaos]
  );

  const municipioOptions = useMemo(
    () => [
      { value: "", label: "Selecione" },
      ...municipios.map((municipio) => ({
        value: String(municipio.id),
        label: municipio.nome,
        keywords: municipio.uf || ""
      }))
    ],
    [municipios]
  );

  const situacaoOptions = [
    { value: "PREVISTA", label: "Em aberto" },
    { value: "PAGA", label: "Paga" },
    { value: "CANCELADA", label: "Cancelada" }
  ];

  return (
    <form
      className="space-y-5"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(buildPayload(values));
      })}
    >
      <Tabs className="space-y-4" defaultValue="basicos">
        <TabsList className="flex w-full flex-wrap justify-start gap-1">
          <TabsTrigger value="basicos">Dados básicos</TabsTrigger>
          <TabsTrigger value="financeiro">Financeiro</TabsTrigger>
          <TabsTrigger value="parcelas">Parcelas</TabsTrigger>
          <TabsTrigger value="pi">Plano interno</TabsTrigger>
        </TabsList>

        <TabsContent className="space-y-4" value="basicos">
          <section className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
            <div className="xl:col-span-1">
              <label className={labelClassName}>Número do convênio</label>
              <Input {...form.register("numero_convenio")} />
            </div>
            <div className="xl:col-span-1">
              <label className={labelClassName}>Ano de referência</label>
              <Input {...form.register("ano_referencia")} inputMode="numeric" />
            </div>
            <div className="xl:col-span-2">
              <label className={labelClassName}>Órgão</label>
              <SearchableSelect
                emptyMessage="Nenhum órgão encontrado."
                onValueChange={(nextValue) => form.setValue("orgao_id", nextValue, { shouldValidate: true })}
                options={orgaoOptions}
                searchPlaceholder="Pesquisar órgão"
                title="Selecionar órgão"
                value={form.watch("orgao_id") || ""}
              />
            </div>

            <div className="xl:col-span-2">
              <label className={labelClassName}>Município</label>
              <SearchableSelect
                emptyMessage="Nenhum município encontrado."
                onValueChange={(nextValue) => form.setValue("municipio_id", nextValue, { shouldValidate: true })}
                options={municipioOptions}
                searchPlaceholder="Pesquisar município"
                title="Selecionar município"
                value={form.watch("municipio_id") || ""}
              />
            </div>

            <div className="xl:col-span-2">
              <label className={labelClassName}>Convenente</label>
              <Input {...form.register("convenente_nome")} />
            </div>

            <div className="xl:col-span-2">
              <label className={labelClassName}>Grupo de despesa</label>
              <Input {...form.register("grupo_despesa")} />
            </div>

            <div>
              <label className={labelClassName}>Data de início</label>
              <Input type="date" {...form.register("data_inicio")} />
            </div>

            <div>
              <label className={labelClassName}>Data de fim</label>
              <Input type="date" {...form.register("data_fim")} />
            </div>
          </section>

          <section>
            <label className={labelClassName}>Objeto</label>
            <Textarea rows={5} {...form.register("objeto")} />
          </section>
        </TabsContent>

        <TabsContent className="space-y-4" value="financeiro">
          <section className="grid gap-4 lg:grid-cols-2 xl:grid-cols-5">
            <div>
              <label className={labelClassName}>Valor do órgão</label>
              <Input {...form.register("valor_orgao")} inputMode="decimal" type="number" min={0} step="0.01" />
            </div>
            <div>
              <label className={labelClassName}>Contrapartida</label>
              <Input {...form.register("valor_contrapartida")} inputMode="decimal" type="number" min={0} step="0.01" />
            </div>
            <div>
              <label className={labelClassName}>Aditivo</label>
              <Input {...form.register("valor_aditivo")} inputMode="decimal" type="number" min={0} step="0.01" />
            </div>
            <div>
              <label className={labelClassName}>Total informado</label>
              <Input {...form.register("valor_total_informado")} inputMode="decimal" type="number" min={0} step="0.01" />
            </div>
            <div>
              <label className={labelClassName}>Total calculado</label>
              <Input {...form.register("valor_total_calculado")} inputMode="decimal" type="number" min={0} step="0.01" />
            </div>
          </section>
        </TabsContent>

        <TabsContent className="space-y-4" value="parcelas">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">Parcelas vinculadas</h3>
              <p className="text-sm text-muted-foreground">Adicione, ajuste ou marque parcelas existentes para remoção ao salvar.</p>
            </div>
            <Button onClick={() => parcelas.append(createEmptyParcela())} type="button" variant="outline">
              <CirclePlus className="h-4 w-4" />
              Nova parcela
            </Button>
          </div>

          <div className="space-y-3">
            {parcelas.fields.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
                Nenhuma parcela cadastrada no formulário.
              </div>
            ) : (
              parcelas.fields.map((field, index) => {
                const deleted = form.watch(`parcelas.${index}.delete`);

                return (
                  <section
                    key={field.id}
                    className={cn(
                      "space-y-4 rounded-xl border border-border px-4 py-4",
                      deleted && "border-dashed bg-muted/30 opacity-80"
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">Parcela {form.watch(`parcelas.${index}.numero`) || index + 1}</p>
                        {deleted ? <p className="text-sm text-muted-foreground">Marcada para remoção no salvamento.</p> : null}
                      </div>
                      <div className="flex gap-2">
                        {deleted ? (
                          <Button
                            onClick={() => form.setValue(`parcelas.${index}.delete`, false)}
                            size="sm"
                            type="button"
                            variant="outline"
                          >
                            <RotateCcw className="h-4 w-4" />
                            Restaurar no formulário
                          </Button>
                        ) : null}
                        <Button
                          onClick={() => {
                            if (form.getValues(`parcelas.${index}.id`)) {
                              form.setValue(`parcelas.${index}.delete`, true);
                              return;
                            }
                            parcelas.remove(index);
                          }}
                          size="sm"
                          type="button"
                          variant="ghost"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remover
                        </Button>
                      </div>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
                      <div>
                        <label className={labelClassName}>Número</label>
                        <Input {...form.register(`parcelas.${index}.numero`)} disabled={deleted} inputMode="numeric" />
                      </div>
                      <div>
                        <label className={labelClassName}>Situação</label>
                        <SearchableSelect
                          disabled={deleted}
                          onValueChange={(nextValue) =>
                            form.setValue(`parcelas.${index}.situacao`, nextValue, { shouldValidate: true })
                          }
                          options={situacaoOptions}
                          searchPlaceholder="Pesquisar situação"
                          title="Selecionar situação"
                          value={form.watch(`parcelas.${index}.situacao`) || "PREVISTA"}
                        />
                      </div>
                      <div>
                        <label className={labelClassName}>Valor previsto</label>
                        <Input
                          {...form.register(`parcelas.${index}.valor_previsto`)}
                          disabled={deleted}
                          inputMode="decimal"
                          min={0}
                          step="0.01"
                          type="number"
                        />
                      </div>
                      <div>
                        <label className={labelClassName}>Valor pago</label>
                        <Input
                          {...form.register(`parcelas.${index}.valor_pago`)}
                          disabled={deleted}
                          inputMode="decimal"
                          min={0}
                          step="0.01"
                          type="number"
                        />
                      </div>
                      <div>
                        <label className={labelClassName}>Data de pagamento</label>
                        <Input {...form.register(`parcelas.${index}.data_pagamento`)} disabled={deleted} type="date" />
                      </div>
                      <div>
                        <label className={labelClassName}>Nota de empenho</label>
                        <Input {...form.register(`parcelas.${index}.nota_empenho`)} disabled={deleted} />
                      </div>
                      <div>
                        <label className={labelClassName}>Data da NE</label>
                        <Input {...form.register(`parcelas.${index}.data_ne`)} disabled={deleted} type="date" />
                      </div>
                      <div>
                        <label className={labelClassName}>Valor empenhado</label>
                        <Input
                          {...form.register(`parcelas.${index}.valor_empenhado`)}
                          disabled={deleted}
                          inputMode="decimal"
                          min={0}
                          step="0.01"
                          type="number"
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClassName}>Observações</label>
                      <Textarea {...form.register(`parcelas.${index}.observacoes`)} disabled={deleted} rows={3} />
                    </div>
                  </section>
                );
              })
            )}
          </div>
        </TabsContent>

        <TabsContent className="space-y-4" value="pi">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">Plano interno</h3>
              <p className="text-sm text-muted-foreground">O convênio pode manter um ou mais códigos de plano interno vinculados.</p>
            </div>
            <Button onClick={() => planosInternos.append({ codigo: "" })} type="button" variant="outline">
              <CirclePlus className="h-4 w-4" />
              Adicionar PI
            </Button>
          </div>

          <div className="space-y-3">
            {planosInternos.fields.map((field, index) => (
              <div key={field.id} className="flex flex-col gap-3 rounded-xl border border-border px-4 py-4 md:flex-row md:items-end">
                <div className="flex-1">
                  <label className={labelClassName}>PI {index + 1}</label>
                  <Input {...form.register(`planos_internos.${index}.codigo`)} placeholder="Ex.: 00000000000" />
                </div>
                <Button
                  onClick={() => {
                    if (planosInternos.fields.length === 1) {
                      form.setValue(`planos_internos.${index}.codigo`, "");
                      return;
                    }
                    planosInternos.remove(index);
                  }}
                  type="button"
                  variant="ghost"
                >
                  <Trash2 className="h-4 w-4" />
                  Remover PI
                </Button>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end">
        <Button disabled={loading} type="submit">
          {loading ? "Salvando..." : "Salvar convênio"}
        </Button>
      </div>
    </form>
  );
}
