import type { ListQueryParams } from "@/api/crud";
import type { TrashMode } from "@/components/data/TrashFilter";

export interface ListOptions {
  page?: number;
  per_page?: number;
  sort?: string;
  trashMode?: TrashMode;
}

export function mergeListParams(base: ListQueryParams = {}, options?: ListOptions): ListQueryParams {
  const params: ListQueryParams = {
    ...base,
    page: options?.page ?? base.page ?? 1,
    per_page: options?.per_page ?? base.per_page ?? 15
  };

  if (options?.sort) {
    params.sort = options.sort;
  }

  if (options?.trashMode === "with") {
    params.with_trashed = 1;
  }

  if (options?.trashMode === "only") {
    params.only_trashed = 1;
  }

  return params;
}