"use client";

import { useQuery } from "@tanstack/react-query";
import { STATUS_CACHE_TTL_MS } from "@/lib/constants/cache";
import { useTRPC } from "@/lib/trpc/client";

export function useStatusData() {
  const trpc = useTRPC();
  const statusQuery = useQuery({
    ...trpc.status.get.queryOptions(),
    refetchInterval: STATUS_CACHE_TTL_MS,
  });

  return {
    statusData: statusQuery.data ?? null,
    isLoading: statusQuery.isPending,
    error: statusQuery.error ? statusQuery.error.message : null,
  };
}
