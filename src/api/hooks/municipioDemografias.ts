import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createResource,
  deleteResource,
  listResource,
  restoreResource,
  showResource,
  updateResource
} from "@/api/crud";
import type { MunicipioDemografia } from "@/api/types";
import { mergeListParams, type ListOptions } from "@/api/hooks/common";

const RESOURCE = "municipio-demografias";

export function useMunicipioDemografias(options?: ListOptions) {
  return useQuery({
    queryKey: [RESOURCE, options],
    queryFn: () => listResource<MunicipioDemografia>(RESOURCE, mergeListParams({}, options))
  });
}

export function useMunicipioDemografia(id?: number) {
  return useQuery({
    enabled: Boolean(id),
    queryKey: [RESOURCE, "detail", id],
    queryFn: () => showResource<MunicipioDemografia>(RESOURCE, id as number)
  });
}

export function useCreateMunicipioDemografia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => createResource<MunicipioDemografia>(RESOURCE, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RESOURCE] })
  });
}

export function useUpdateMunicipioDemografia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Record<string, unknown> }) =>
      updateResource<MunicipioDemografia>(RESOURCE, id, payload),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE] });
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "detail", vars.id] });
    }
  });
}

export function useDeleteMunicipioDemografia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteResource(RESOURCE, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RESOURCE] })
  });
}

export function useRestoreMunicipioDemografia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => restoreResource(RESOURCE, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RESOURCE] })
  });
}