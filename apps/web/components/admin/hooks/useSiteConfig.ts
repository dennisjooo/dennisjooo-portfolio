"use client";

import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { siteToast } from "@/lib/ui/siteToast";
import { useTRPC, useTRPCClient } from "@/lib/trpc/client";
import type { SiteConfig } from "@/lib/db/schema";

type SiteConfigData = Omit<SiteConfig, "id" | "createdAt" | "updatedAt">;

export function useSiteConfig() {
  const trpc = useTRPC();
  const trpcClient = useTRPCClient();
  const queryClient = useQueryClient();

  const configQuery = useQuery(trpc.siteConfig.get.queryOptions());

  const updateMutation = useMutation({
    mutationFn: (updates: Partial<SiteConfigData>) =>
      trpcClient.siteConfig.update.mutate({
        profileImageUrl: updates.profileImageUrl ?? undefined,
        aboutSections: updates.aboutSections ?? undefined,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: trpc.siteConfig.get.queryKey(),
      });
    },
  });

  const updateConfig = useCallback(
    async (updates: Partial<SiteConfigData>) => {
      try {
        return await updateMutation.mutateAsync(updates);
      } catch (error) {
        console.error("Failed to update site config:", error);
        siteToast.error("Failed to save configuration");
        throw error;
      }
    },
    [updateMutation],
  );

  return {
    config: configQuery.data ?? null,
    loading: configQuery.isPending,
    updateConfig,
  };
}
