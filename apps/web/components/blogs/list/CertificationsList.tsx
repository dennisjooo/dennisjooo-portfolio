"use client";

import { CertificationCard } from "./CertificationCard";
import type { Certification } from "@/lib/db/schema";
import { PaginatedList } from "@/components/shared";
import { CertificationsListSkeleton } from "./skeletons";
import type { PaginationResult } from "@/lib/types/pagination";
import { useMemo } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useTRPC } from "@/lib/trpc/client";
import { useInfiniteScroll } from "@/lib/hooks/data/useInfiniteScroll";

import { PUBLIC_LIST_PAGE_SIZE } from "@/lib/constants/blogsList";

interface CertificationsListProps {
  initialData?: Certification[];
  initialPagination?: PaginationResult;
}

export default function CertificationsList({
  initialData,
  initialPagination,
}: CertificationsListProps) {
  const trpc = useTRPC();
  const query = useInfiniteQuery(
    trpc.certifications.list.infiniteQueryOptions(
      { limit: PUBLIC_LIST_PAGE_SIZE },
      {
        getNextPageParam: (lastPage) =>
          lastPage.pagination.nextCursor ?? undefined,
        initialCursor: null,
        initialData:
          initialData && initialPagination
            ? {
                pages: [{ items: initialData, pagination: initialPagination }],
                pageParams: [null],
              }
            : undefined,
      },
    ),
  );

  const items = useMemo(
    () => query.data?.pages.flatMap((page) => page.items) ?? initialData ?? [],
    [query.data, initialData],
  );

  const pagination = query.data?.pages.at(-1)?.pagination ??
    initialPagination ?? {
      total: items.length,
      limit: PUBLIC_LIST_PAGE_SIZE,
      hasMore: false,
      nextCursor: null,
    };

  const sentinelRef = useInfiniteScroll({
    onLoadMore: () => {
      if (query.hasNextPage && !query.isFetchingNextPage) {
        void query.fetchNextPage();
      }
    },
    hasMore: Boolean(query.hasNextPage),
    isLoading: query.isFetchingNextPage,
  });

  const paginatedList = {
    items,
    loading: query.isPending && items.length === 0,
    loadingMore: query.isFetchingNextPage,
    pagination,
    sentinelRef,
  };

  if (paginatedList.loading) {
    return <CertificationsListSkeleton count={PUBLIC_LIST_PAGE_SIZE} />;
  }

  return (
    <PaginatedList
      {...paginatedList}
      emptyMessage="No certifications found"
      itemName="certification"
      gapClassName="gap-6 md:gap-8"
      loadingMoreSkeleton={<CertificationsListSkeleton count={3} />}
      keyExtractor={(cert) => cert.id}
      renderItem={(cert, index) => (
        <CertificationCard certification={cert} index={index} />
      )}
    />
  );
}
