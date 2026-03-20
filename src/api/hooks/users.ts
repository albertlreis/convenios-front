import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createResource,
  deleteResource,
  listResource,
  patchResource,
  restoreResource,
  showResource,
  updateResource
} from "@/api/crud";
import { mergeListParams, type ListOptions } from "@/api/hooks/common";
import type { User } from "@/api/types";

const RESOURCE = "users";

export function useUsers(options?: ListOptions) {
  return useQuery({
    queryKey: [RESOURCE, options],
    queryFn: () => listResource<User>(RESOURCE, mergeListParams({}, options))
  });
}

export function useUser(id?: number) {
  return useQuery({
    enabled: Boolean(id),
    queryKey: [RESOURCE, "detail", id],
    queryFn: () => showResource<User>(RESOURCE, id as number)
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => createResource<User>(RESOURCE, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RESOURCE] })
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Record<string, unknown> }) =>
      updateResource<User>(RESOURCE, id, payload),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE] });
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "detail", vars.id] });
    }
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteResource(RESOURCE, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RESOURCE] })
  });
}

export function useRestoreUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => restoreResource(RESOURCE, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RESOURCE] })
  });
}

export function useUpdateUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, is_active }: { id: number; is_active: boolean }) =>
      patchResource<User>(RESOURCE, `${id}/status`, { is_active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RESOURCE] })
  });
}

export function useResetUserPassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Record<string, unknown> }) =>
      patchResource<User>(RESOURCE, `${id}/password`, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RESOURCE] })
  });
}
