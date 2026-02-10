import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createResource,
  deleteResource,
  listResource,
  restoreResource,
  showResource,
  updateResource
} from "@/api/crud";
import type { MandatoPrefeito } from "@/api/types";
import { mergeListParams, type ListOptions } from "@/api/hooks/common";
import { isDateVigenteHoje } from "@/utils/dates";

const RESOURCE = "mandatos";

interface MandatoListOptions extends ListOptions {
  municipio_id?: number;
  vigente_hoje?: boolean;
}

export function useMandatos(options?: MandatoListOptions) {
  return useQuery({
    queryKey: [RESOURCE, options],
    queryFn: async () => {
      const list = await listResource<MandatoPrefeito>(
        RESOURCE,
        mergeListParams(
          {
            municipio_id: options?.municipio_id,
            vigente_hoje: options?.vigente_hoje ? 1 : undefined
          },
          options
        )
      );

      if (!options?.vigente_hoje) {
        return list;
      }

      return {
        ...list,
        items: list.items.filter((item) => {
          const situacaoVigente =
            item.situacao === "EM_EXERCICIO" || item.situacao === "AFASTADO" || item.situacao === "INTERINO";
          return situacaoVigente && isDateVigenteHoje(item.inicio, item.fim);
        }),
        todo: "TODO backend: expor filtro vigente_hoje no endpoint /mandatos"
      };
    }
  });
}

export function useMandato(id?: number) {
  return useQuery({
    enabled: Boolean(id),
    queryKey: [RESOURCE, "detail", id],
    queryFn: () => showResource<MandatoPrefeito>(RESOURCE, id as number)
  });
}

export function useCreateMandato() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => createResource<MandatoPrefeito>(RESOURCE, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RESOURCE] })
  });
}

export function useUpdateMandato() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Record<string, unknown> }) =>
      updateResource<MandatoPrefeito>(RESOURCE, id, payload),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE] });
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "detail", vars.id] });
    }
  });
}

export function useDeleteMandato() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteResource(RESOURCE, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RESOURCE] })
  });
}

export function useRestoreMandato() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => restoreResource(RESOURCE, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RESOURCE] })
  });
}