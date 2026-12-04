"use client";

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTRPC } from "@/lib/trpc/client";
import type { AdminEntityKey } from "./adminEntities";

export const adminQueryKey = (entity: AdminEntityKey) =>
  ["admin", entity] as const;

export function useRefreshAdmin(entity: AdminEntityKey) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  return useCallback(async () => {
    await Promise.all(
      [
        adminQueryKey(entity),
        trpc.admin.counts.queryKey(),
        ...(entity === "shots" ? [trpc.shots.pathKey()] : []),
      ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
    );
  }, [entity, queryClient, trpc]);
}
