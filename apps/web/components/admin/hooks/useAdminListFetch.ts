"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { parseAsString, parseAsStringLiteral, useQueryState } from "nuqs";
import { siteToast } from "@/lib/ui/siteToast";
import { useTRPCClient } from "@/lib/trpc/client";
import { adminEntity, type AdminEntityKey } from "./adminEntities";
import { adminQueryKey, useRefreshAdmin } from "./useRefreshAdmin";

const EMPTY_ITEMS: never[] = [];

function filterValues(entity: AdminEntityKey, key: "type" | "status") {
  const filter = adminEntity(entity).filters?.find((f) => f.key === key);
  return filter?.options.map((option) => option.value) ?? [];
}

export function useAdminListFetch<T>(entity: AdminEntityKey, pageSize: number) {
  const trpcClient = useTRPCClient();
  const refresh = useRefreshAdmin(entity);
  const { list, reorder, itemName } = adminEntity(entity);
  const reorderable = Boolean(reorder);

  const [q, setQ] = useQueryState(
    "q",
    parseAsString.withDefault("").withOptions({ throttleMs: 300 }),
  );
  const [status, setStatus] = useQueryState(
    "status",
    parseAsStringLiteral(filterValues(entity, "status")),
  );
  const [type, setType] = useQueryState(
    "type",
    parseAsStringLiteral(filterValues(entity, "type")),
  );
  const [sortBy, setSortBy] = useQueryState("sort", parseAsString);
  const [sortOrder, setSortOrder] = useQueryState(
    "order",
    parseAsStringLiteral(["asc", "desc"] as const),
  );

  const filterKey = `${q}|${status ?? ""}|${type ?? ""}|${sortBy ?? ""}|${sortOrder ?? ""}`;
  const [pageState, setPageState] = useState({ page: 1, filterKey });
  if (pageState.filterKey !== filterKey) {
    setPageState({ page: 1, filterKey });
  }
  const currentPage = pageState.filterKey === filterKey ? pageState.page : 1;

  const cursorsRef = useRef<(string | null)[]>([null]);
  const cursorsFilterRef = useRef(filterKey);
  if (cursorsFilterRef.current !== filterKey) {
    cursorsFilterRef.current = filterKey;
    cursorsRef.current = [null];
  }

  const listInput = useMemo(
    () => ({
      limit: pageSize,
      cursor: reorderable
        ? null
        : (cursorsRef.current[currentPage - 1] ?? null),
      sortBy,
      sortOrder,
      q: q || undefined,
      type: type ?? undefined,
      status: status ?? undefined,
    }),
    [pageSize, reorderable, currentPage, sortBy, sortOrder, q, type, status],
  );

  const listQuery = useQuery({
    queryKey: [...adminQueryKey(entity), "list", listInput],
    queryFn: () => list(trpcClient, listInput),
  });

  useEffect(() => {
    const nextCursor = listQuery.data?.pagination.nextCursor;
    if (nextCursor) {
      cursorsRef.current[currentPage] = nextCursor;
    }
  }, [listQuery.data, currentPage]);

  const items = (listQuery.data?.items ?? EMPTY_ITEMS) as T[];
  const totalItems = listQuery.data?.pagination.total ?? 0;
  const totalPages = reorderable
    ? 1
    : Math.max(1, Math.ceil(totalItems / pageSize));

  const filters = useMemo(() => {
    const next: Record<string, string> = {};
    if (type) next.type = type;
    if (status) next.status = status;
    return next;
  }, [type, status]);

  const handleSearch = useCallback(
    (query: string) => {
      void setQ(query);
    },
    [setQ],
  );

  const handleFilter = useCallback(
    (key: string, value: string) => {
      if (key === "status") void setStatus(value || null);
      if (key === "type") void setType(value || null);
    },
    [setStatus, setType],
  );

  const handleSort = useCallback(
    (key: string) => {
      let nextSortOrder: "asc" | "desc" | null = "asc";
      if (sortBy === key) {
        if (sortOrder === "asc") nextSortOrder = "desc";
        else nextSortOrder = null;
      }
      void setSortBy(nextSortOrder ? key : null);
      void setSortOrder(nextSortOrder);
    },
    [sortBy, sortOrder, setSortBy, setSortOrder],
  );

  const handlePageChange = useCallback(
    (page: number) => {
      setPageState({ page, filterKey });
    },
    [filterKey],
  );

  const handleReorder = useCallback(
    async (nextItems: T[]) => {
      if (!reorder) return;
      const payload = nextItems.map((item, index) => ({
        id: (item as { id: string }).id,
        order: index,
      }));
      try {
        await reorder(trpcClient, payload);
        siteToast.success("Order updated");
      } catch (error) {
        console.error(`Failed to reorder ${itemName}s:`, error);
        siteToast.error("Failed to update order");
      }
      await refresh();
    },
    [reorder, itemName, refresh, trpcClient],
  );

  return {
    items,
    loading: listQuery.isPending,
    currentPage,
    totalPages,
    totalItems,
    searchQuery: q,
    filters,
    sortBy,
    sortOrder,
    reorderable,
    handlePageChange,
    handleSearch,
    handleFilter,
    handleSort,
    refresh,
    handleReorder,
  };
}
