import { api } from "@/api/http";
import { parseItemResponse, parseListResponse } from "@/api/pagination";

export interface ListQueryParams {
  page?: number;
  per_page?: number;
  sort?: string;
  with_trashed?: 1;
  only_trashed?: 1;
  [key: string]: string | number | boolean | Array<string | number> | null | undefined;
}

export async function listResource<T>(resource: string, params?: ListQueryParams) {
  const response = await api.get(resource, { params });
  return parseListResponse<T>(response.data);
}

export async function showResource<T>(resource: string, id: number | string) {
  const response = await api.get(`${resource}/${id}`);
  return parseItemResponse<T>(response.data);
}

export async function createResource<T>(resource: string, payload: Record<string, unknown>) {
  const response = await api.post(resource, payload);
  return parseItemResponse<T>(response.data);
}

export async function updateResource<T>(resource: string, id: number | string, payload: Record<string, unknown>) {
  const response = await api.put(`${resource}/${id}`, payload);
  return parseItemResponse<T>(response.data);
}

export async function patchResource<T>(resource: string, id: number | string, payload: Record<string, unknown>) {
  const response = await api.patch(`${resource}/${id}`, payload);
  return parseItemResponse<T>(response.data);
}

export async function deleteResource(resource: string, id: number | string) {
  await api.delete(`${resource}/${id}`);
}

export async function restoreResource(resource: string, id: number | string) {
  try {
    const response = await api.post(`${resource}/${id}/restore`);
    return response.data;
  } catch {
    const response = await api.patch(`${resource}/${id}/restore`);
    return response.data;
  }
}
