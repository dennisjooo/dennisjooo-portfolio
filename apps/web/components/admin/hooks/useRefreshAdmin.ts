"use client";

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { AdminEntityKey } from "./adminEntities";

export const adminQueryKey = (entity: AdminEntityKey) =>
  ["admin", entity] as const;

/** Lists, counts and activity all derive from the same rows, so a write stales everything. */
export function useRefreshAdmin() {
  const queryClient = useQueryClient();
  return useCallback(() => queryClient.invalidateQueries(), [queryClient]);
}
