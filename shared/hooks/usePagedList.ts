import { useEffect, useState } from "react";
import { apiRequest } from "@/shared/data/apiClient";
import type { PageMeta } from "@/shared/lib/http";

type LoadedList<T> = { requestKey: string; items: T[]; meta?: PageMeta; errorMessage: string | null };

const LOAD_ERROR_MESSAGE = "Gagal memuat data";

function buildListUrl(endpoint: string, page: number, search: string): string {
  const params = new URLSearchParams({ page: String(page) });
  if (search) params.set("q", search);
  return `${endpoint}?${params}`;
}

async function loadList<T>(url: string, requestKey: string): Promise<LoadedList<T>> {
  try {
    const body = await apiRequest<T[]>(url);
    return { requestKey, items: body?.data ?? [], meta: body?.meta, errorMessage: null };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : LOAD_ERROR_MESSAGE;
    return { requestKey, items: [], errorMessage };
  }
}

export function usePagedList<T>(endpoint: string) {
  const [query, setQuery] = useState({ page: 1, search: "", reloadCount: 0 });
  const [loaded, setLoaded] = useState<LoadedList<T>>();
  const url = buildListUrl(endpoint, query.page, query.search);
  const requestKey = `${url}#${query.reloadCount}`;

  useEffect(() => {
    let isStale = false;
    async function load() {
      const result = await loadList<T>(url, requestKey);
      if (!isStale) setLoaded(result);
    }
    load();
    return () => {
      isStale = true;
    };
  }, [url, requestKey]);

  return {
    items: loaded?.items ?? [],
    meta: loaded?.meta,
    errorMessage: loaded?.errorMessage ?? null,
    isLoading: loaded?.requestKey !== requestKey,
    search: query.search,
    setPage: (page: number) => setQuery((current) => ({ ...current, page })),
    setSearch: (search: string) => setQuery((current) => ({ ...current, search, page: 1 })),
    reload: () => setQuery((current) => ({ ...current, reloadCount: current.reloadCount + 1 })),
  };
}
