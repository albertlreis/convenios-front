import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createResource,
  deleteResource,
  listResource,
  restoreResource,
  showResource,
  updateResource
} from "@/api/crud";
import type { Orgao } from "@/api/types";
import { mergeListParams, type ListOptions } from "@/api/hooks/common";

const RESOURCE = "orgaos";

export function useOrgaos(options?: ListOptions) {
  return useQuery({
    queryKey: [RESOURCE, options],
    queryFn: () => listResource<Orgao>(RESOURCE, mergeListParams({}, options))
  });
}

export function useOrgao(id?: number) {
  return useQuery({
    enabled: Boolean(id),
    queryKey: [RESOURCE, "detail", id],
    queryFn: () => showResource<Orgao>(RESOURCE, id as number)
  });
}

export function useCreateOrgao() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => createResource<Orgao>(RESOURCE, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RESOURCE] })
  });
}

export function useUpdateOrgao() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Record<string, unknown> }) =>
      updateResource<Orgao>(RESOURCE, id, payload),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE] });
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "detail", vars.id] });
    }
  });
}

export function useDeleteOrgao() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteResource(RESOURCE, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RESOURCE] })
  });
}

export function useRestoreOrgao() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => restoreResource(RESOURCE, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RESOURCE] })
  });
}