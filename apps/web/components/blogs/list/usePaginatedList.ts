"use client";

import { useCallback, useRef } from "react";
import type {
  InfiniteData,
  UseInfiniteQueryResult,
} from "@tanstack/react-query";
import type { Page } from "@/lib/types/pagination";

export function fromFirstPage<T>(firstPage: Page<T>) {
  return {
    getNextPageParam: (lastPage: Page<unknown>) =>
      lastPage.pagination.nextCursor ?? undefined,
    initialCursor: null,
    initialData: { pages: [firstPage], pageParams: [null] },
  };
}

export function usePaginatedList<T>(
  query: UseInfiniteQueryResult<InfiniteData<Page<T>>, unknown>,
  rootMargin = "100px",
) {
  const { data, hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  const observer = useRef<IntersectionObserver | null>(null);

  const sentinelRef = useCallback(
    (node: HTMLDivElement | null) => {
      observer.current?.disconnect();
      if (!node || !hasNextPage || isFetchingNextPage) return;
      observer.current = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) void fetchNextPage();
        },
        { rootMargin, threshold: 0.1 },
      );
      observer.current.observe(node);
    },
    [hasNextPage, isFetchingNextPage, fetchNextPage, rootMargin],
  );

  const pages = data?.pages ?? [];

  return {
    items: pages.flatMap((page) => page.items),
    total: pages.at(-1)?.pagination.total ?? 0,
    hasMore: Boolean(hasNextPage),
    loadingMore: isFetchingNextPage,
    sentinelRef,
  };
}
