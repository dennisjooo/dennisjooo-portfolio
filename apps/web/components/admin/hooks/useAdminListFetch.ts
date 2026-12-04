"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { parseAsString, parseAsStringLiteral, useQueryState } from "nuqs";
import { siteToast } from "@/lib/ui/siteToast";
import { BLOG_STATUSES, BLOG_TYPES } from "@/lib/types/blog";
import { useTRPC, useTRPCClient } from "@/lib/trpc/client";
import {
  fetchAdminList,
  reorderAdminEntity,
  type AdminListEntity,
} from "./adminEntities";

const EMPTY_ITEMS: never[] = [];

interface UseAdminListFetchOptions {
  entity: AdminListEntity;
  pageSize: number;
  statuses?: readonly string[];
  enableReorder: boolean;
  itemName: string;
}

export function useAdminListFetch<T>({
  entity,
  pageSize,
  statuses = BLOG_STATUSES,
  enableReorder,
  itemName,
}: UseAdminListFetchOptions) {
  const trpc = useTRPC();
  const trpcClient = useTRPCClient();
  const queryClient = useQueryClient();

  const [q, setQ] = useQueryState(
    "q",
    parseAsString.withDefault("").withOptions({ throttleMs: 300 }),
  );
  const [status, setStatus] = useQueryState(
    "status",
    parseAsStringLiteral(statuses),
  );
  const [type, setType] = useQueryState(
    "type",
    parseAsStringLiteral(BLOG_TYPES),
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
      cursor: enableReorder
        ? null
        : (cursorsRef.current[currentPage - 1] ?? null),
      sortBy,
      sortOrder,
      q: q || undefined,
      type: type ?? undefined,
      status: status ?? undefined,
    }),
    [pageSize, enableReorder, currentPage, sortBy, sortOrder, q, type, status],
  );

  const countsQueryKey = trpc.admin.counts.queryKey();
  const listQuery = useQuery({
    queryKey: ["admin", entity, "list", listInput],
    queryFn: () => fetchAdminList(trpcClient, entity, listInput),
  });

  useEffect(() => {
    const nextCursor = listQuery.data?.pagination.nextCursor;
    if (nextCursor) {
      cursorsRef.current[currentPage] = nextCursor;
    }
  }, [listQuery.data, currentPage]);

  const items = (listQuery.data?.items ?? EMPTY_ITEMS) as T[];
  const totalItems = listQuery.data?.pagination.total ?? 0;
  const totalPages = enableReorder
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
      if (key === "status") {
        void setStatus(value === "" ? null : (value as typeof status));
      }
      if (key === "type") {
        void setType(value === "" ? null : (value as typeof type));
      }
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

  const refresh = useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: ["admin", entity, "list"],
    });
    await queryClient.invalidateQueries({ queryKey: countsQueryKey });
  }, [entity, queryClient, countsQueryKey]);

  const handleReorder = useCallback(
    async (nextItems: T[]) => {
      if (!enableReorder) return;
      const payload = nextItems.map((item, index) => ({
        id: (item as { id: string }).id,
        order: index,
      }));
      try {
        await reorderAdminEntity(trpcClient, entity, payload);
        siteToast.success("Order updated");
        await refresh();
      } catch (error) {
        console.error(`Failed to reorder ${itemName}s:`, error);
        siteToast.error("Failed to update order");
        await refresh();
      }
    },
    [enableReorder, entity, itemName, refresh, trpcClient],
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
    handlePageChange,
    handleSearch,
    handleFilter,
    handleSort,
    refresh,
    handleReorder,
  };
}
