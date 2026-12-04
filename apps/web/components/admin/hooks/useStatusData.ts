"use client";

import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/lib/trpc/client";

const POLLING_INTERVAL = 30000;

export function useStatusData() {
  const trpc = useTRPC();
  const statusQuery = useQuery({
    ...trpc.status.get.queryOptions(),
    refetchInterval: POLLING_INTERVAL,
  });

  return {
    statusData: statusQuery.data ?? null,
    isLoading: statusQuery.isPending,
    error: statusQuery.error ? statusQuery.error.message : null,
  };
}
