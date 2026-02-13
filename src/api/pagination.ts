import type { ApiLinks, ApiMeta } from "@/api/types";

export interface PaginationState {
  currentPage: number;
  perPage: number;
  total: number;
  totalPages: number;
}

export interface ParsedList<T> {
  items: T[];
  meta?: ApiMeta;
  links?: ApiLinks;
  pagination: PaginationState;
  raw: unknown;
}

function buildFallbackPagination(length: number): PaginationState {
  return {
    currentPage: 1,
    perPage: length,
    total: length,
    totalPages: 1
  };
}

export function parseListResponse<T>(payload: unknown): ParsedList<T> {
  if (payload && typeof payload === "object" && "sucesso" in payload && "data" in payload) {
    const typed = payload as {
      data?: {
        results?: unknown[];
        pagination?: { page?: number; perPage?: number; total?: number; lastPage?: number };
      };
    };

    if (Array.isArray(typed.data?.results)) {
      const pagination = typed.data?.pagination;
      return {
        items: typed.data.results as T[],
        pagination: {
          currentPage: Number(pagination?.page ?? 1),
          perPage: Number(pagination?.perPage ?? typed.data.results.length),
          total: Number(pagination?.total ?? typed.data.results.length),
          totalPages: Number(pagination?.lastPage ?? 1)
        },
        raw: payload
      };
    }
  }

  if (Array.isArray(payload)) {
    return {
      items: payload as T[],
      pagination: buildFallbackPagination(payload.length),
      raw: payload
    };
  }

  if (payload && typeof payload === "object") {
    const dataObject = payload as { data?: unknown; meta?: ApiMeta; links?: ApiLinks };

    if (Array.isArray(dataObject.data)) {
      const meta = dataObject.meta;
      const perPage = Number(meta?.per_page ?? dataObject.data.length ?? 15);
      const total = Number(meta?.total ?? dataObject.data.length);
      const currentPage = Number(meta?.current_page ?? 1);
      const totalPages = Number(meta?.last_page ?? Math.max(1, Math.ceil(total / Math.max(perPage, 1))));

      return {
        items: dataObject.data as T[],
        meta,
        links: dataObject.links,
        pagination: {
          currentPage,
          perPage,
          total,
          totalPages
        },
        raw: payload
      };
    }

    if (dataObject.data && typeof dataObject.data === "object") {
      return {
        items: [dataObject.data as T],
        pagination: buildFallbackPagination(1),
        raw: payload
      };
    }
  }

  return {
    items: [],
    pagination: buildFallbackPagination(0),
    raw: payload
  };
}

export function parseItemResponse<T>(payload: unknown): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    const typed = payload as { data?: T };
    if (typed.data !== undefined) {
      return typed.data;
    }
  }

  return payload as T;
}
