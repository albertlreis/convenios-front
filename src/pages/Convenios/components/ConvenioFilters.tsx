import type { ConvenioFilters, Municipio, Orgao, Partido } from "@/api/types";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";

interface Props {
  value: ConvenioFilters;
  municipios: Municipio[];
  orgaos: Orgao[];
  partidos: Partido[];
  onChange: (next: ConvenioFilters) => void;
  onReset: () => void;
}

export function ConvenioFilters({ value, municipios, orgaos, partidos, onChange, onReset }: Props) {
  return (
    <div className="grid gap-3 md:grid-cols-4">
      <div>
        <label className="mb-1 block text-xs font-medium">Municipio</label>
        <NativeSelect
          value={value.municipio_id ?? ""}
          onChange={(event) =>
            onChange({ ...value, municipio_id: event.target.value ? Number(event.target.value) : undefined })
          }
        >
          <option value="">Todos</option>
          {municipios.map((municipio) => (
            <option key={municipio.id} value={municipio.id}>
              {municipio.nome}
            </option>
          ))}
        </NativeSelect>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium">Orgao</label>
        <NativeSelect
          value={value.orgao_id ?? ""}
          onChange={(event) => onChange({ ...value, orgao_id: event.target.value ? Number(event.target.value) : undefined })}
        >
          <option value="">Todos</option>
          {orgaos.map((orgao) => (
            <option key={orgao.id} value={orgao.id}>
              {orgao.sigla || orgao.nome || `Orgao ${orgao.id}`}
            </option>
          ))}
        </NativeSelect>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium">Partido vigente</label>
        <NativeSelect
          value={value.partido_id ?? ""}
          onChange={(event) =>
            onChange({ ...value, partido_id: event.target.value ? Number(event.target.value) : undefined })
          }
        >
          <option value="">Todos</option>
          {partidos.map((partido) => (
            <option key={partido.id} value={partido.id}>
              {partido.sigla || partido.nome || `Partido ${partido.id}`}
            </option>
          ))}
        </NativeSelect>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium">Plano interno</label>
        <Input
          value={value.plano_interno ?? ""}
          onChange={(event) => onChange({ ...value, plano_interno: event.target.value || undefined })}
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium">Numero convenio</label>
        <Input
          value={value.numero_convenio ?? ""}
          onChange={(event) => onChange({ ...value, numero_convenio: event.target.value || undefined })}
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium">Valor em aberto min</label>
        <Input
          type="number"
          min={0}
          value={value.valor_em_aberto_min ?? ""}
          onChange={(event) =>
            onChange({
              ...value,
              valor_em_aberto_min: event.target.value ? Number(event.target.value) : undefined
            })
          }
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium">Valor em aberto max</label>
        <Input
          type="number"
          min={0}
          value={value.valor_em_aberto_max ?? ""}
          onChange={(event) =>
            onChange({
              ...value,
              valor_em_aberto_max: event.target.value ? Number(event.target.value) : undefined
            })
          }
        />
      </div>

      <div className="space-y-2 rounded-md border bg-muted/30 p-2">
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={Boolean(value.com_parcelas_em_aberto)}
            onCheckedChange={(checked) => onChange({ ...value, com_parcelas_em_aberto: Boolean(checked) })}
          />
          Com parcelas em aberto
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={Boolean(value.prefeito_primeiro_mandato)}
            onCheckedChange={(checked) => onChange({ ...value, prefeito_primeiro_mandato: Boolean(checked) })}
          />
          Prefeito 1o mandato
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={Boolean(value.prefeito_segundo_mandato)}
            onCheckedChange={(checked) => onChange({ ...value, prefeito_segundo_mandato: Boolean(checked) })}
          />
          Prefeito 2o mandato
        </label>
      </div>

      <div className="md:col-span-4 flex justify-end">
        <Button variant="outline" onClick={onReset}>
          Limpar filtros
        </Button>
      </div>
    </div>
  );
}