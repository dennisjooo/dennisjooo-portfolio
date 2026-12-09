"use client";

import type { ReactNode } from "react";
import { EmptyState } from "@/components/shared/list/EmptyState";
import { cn } from "@/lib/utils";
import type { usePaginatedList } from "./usePaginatedList";

interface PaginatedListProps<T> {
  list: Omit<ReturnType<typeof usePaginatedList<T>>, "items">;
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;
  keyExtractor: (item: T) => string;
  emptyMessage: string;
  itemName: string;
  loadingMoreFallback: ReactNode;
  gridClassName: string;
}

export function PaginatedList<T>({
  list,
  items,
  renderItem,
  keyExtractor,
  emptyMessage,
  itemName,
  loadingMoreFallback,
  gridClassName,
}: PaginatedListProps<T>) {
  if (items.length === 0) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <div className="w-full">
      <div className={cn("grid", gridClassName)}>
        {items.map((item, index) => (
          <div key={keyExtractor(item)} className="content-in">
            {renderItem(item, index)}
          </div>
        ))}
      </div>

      {list.loadingMore && (
        <div className="mt-8 md:mt-10">{loadingMoreFallback}</div>
      )}

      <div ref={list.sentinelRef} className="h-4 w-full" aria-hidden="true" />

      {!list.hasMore && (
        <div className="flex w-full justify-center py-8">
          <p className="font-mono text-xs text-muted-foreground">
            Showing all {list.total} {itemName}
            {list.total === 1 ? "" : "s"}
          </p>
        </div>
      )}
    </div>
  );
}
