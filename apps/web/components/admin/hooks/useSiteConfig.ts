"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { siteToast } from "@/lib/ui/siteToast";
import { useTRPC } from "@/lib/trpc/client";

export function useSiteConfig() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const configQuery = useQuery(trpc.siteConfig.get.queryOptions());

  const updateMutation = useMutation(
    trpc.siteConfig.update.mutationOptions({
      onSuccess: () => {
        void queryClient.invalidateQueries({
          queryKey: trpc.siteConfig.get.queryKey(),
        });
      },
      onError: (error) => {
        console.error("Failed to update site config:", error);
        siteToast.error("Failed to save configuration");
      },
    }),
  );

  return {
    config: configQuery.data ?? null,
    loading: configQuery.isPending,
    updateConfig: updateMutation.mutate,
    saving: updateMutation.isPending,
  };
}
