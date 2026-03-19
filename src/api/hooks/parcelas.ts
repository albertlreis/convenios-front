import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createResource,
  deleteResource,
  listResource,
  restoreResource,
  showResource,
  updateResource
} from "@/api/crud";
import { api } from "@/api/http";
import type { Parcela } from "@/api/types";
import { mergeListParams, type ListOptions } from "@/api/hooks/common";

const RESOURCE = "parcelas";

export function useParcelas(options?: ListOptions) {
  return useQuery({
    queryKey: [RESOURCE, options],
    queryFn: () => listResource<Parcela>(RESOURCE, mergeListParams({}, options))
  });
}

export function useParcela(id?: number) {
  return useQuery({
    enabled: Boolean(id),
    queryKey: [RESOURCE, "detail", id],
    queryFn: () => showResource<Parcela>(RESOURCE, id as number)
  });
}

export function useCreateParcela() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => createResource<Parcela>(RESOURCE, payload),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE] });
      const convenioId = vars.convenio_id as number | undefined;
      if (convenioId) {
        queryClient.invalidateQueries({ queryKey: ["convenios", convenioId] });
      }
    }
  });
}

export function useUpdateParcela() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Record<string, unknown> }) =>
      updateResource<Parcela>(RESOURCE, id, payload),
    onSuccess: (data, vars) => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE] });
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "detail", vars.id] });
      const convenioId = (data as Parcela)?.convenio_id;
      if (convenioId) {
        queryClient.invalidateQueries({ queryKey: ["convenios", convenioId] });
      }
    }
  });
}

export function useDeleteParcela() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (arg: number | { id: number; convenioId?: number }) => {
      const params = typeof arg === "number" ? { id: arg, convenioId: undefined as number | undefined } : arg;
      await deleteResource(RESOURCE, params.id);
      return params;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE] });
      const convenioId = typeof vars === "number" ? undefined : vars.convenioId;
      if (convenioId) {
        queryClient.invalidateQueries({ queryKey: ["convenios", convenioId] });
      }
    }
  });
}

export function useRestoreParcela() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => restoreResource(RESOURCE, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RESOURCE] })
  });
}

export function usePatchParcelaPagamento() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Record<string, unknown> }) =>
      api.patch(`${RESOURCE}/${id}/pagamento`, payload).then((response) => {
        const data = response.data as { data?: Parcela } | Parcela;
        if (data && typeof data === "object" && "data" in data) {
          return data.data as Parcela;
        }
        return data as Parcela;
      }),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE] });
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "detail", vars.id] });
      queryClient.invalidateQueries({ queryKey: ["convenios"] });
    }
  });
}
