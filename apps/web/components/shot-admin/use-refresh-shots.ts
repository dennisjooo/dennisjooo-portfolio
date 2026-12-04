"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useTRPC } from "@/lib/trpc/client";

/** Reloads the admin list and every shot query after a mutation. */
export function useRefreshShots() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin", "shots", "list"] }),
      queryClient.invalidateQueries({ queryKey: trpc.shots.pathKey() }),
    ]);
  };
}
