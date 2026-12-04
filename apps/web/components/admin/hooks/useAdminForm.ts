"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { siteToast } from "@/lib/ui/siteToast";
import { useTRPCClient } from "@/lib/trpc/client";
import { capitalize } from "@/lib/utils";
import { ADMIN_FORM_ENTITIES, type AdminFormEntityKey } from "./adminEntities";
import { adminQueryKey, useRefreshAdmin } from "./useRefreshAdmin";

export function useAdminForm<T>(entity: AdminFormEntityKey, id?: string) {
  const router = useRouter();
  const trpcClient = useTRPCClient();
  const refresh = useRefreshAdmin(entity);
  const { itemName, path, get, create, update } = ADMIN_FORM_ENTITIES[entity];

  const itemQuery = useQuery({
    queryKey: [...adminQueryKey(entity), "item", id],
    queryFn: async () => (await get(trpcClient, id!)) as T,
    enabled: Boolean(id),
    gcTime: 0,
  });

  const { mutateAsync } = useMutation({
    mutationFn: async (data: Partial<T>) => {
      await (id
        ? update(trpcClient, id, data as object)
        : create(trpcClient, data as never));
    },
  });

  useEffect(() => {
    if (!itemQuery.isError) return;
    siteToast.error(`${capitalize(itemName)} not found`);
    router.push(path);
  }, [itemName, itemQuery.isError, path, router]);

  /** Reports its own failure and rethrows, so callers can skip follow-up work. */
  const handleSubmit = useCallback(
    async (data: Partial<T>) => {
      try {
        await mutateAsync(data);
      } catch (error) {
        siteToast.error(`Failed to save ${itemName}`);
        throw error;
      }
      siteToast.success(
        `${capitalize(itemName)} ${id ? "updated" : "created"} successfully`,
      );
      void refresh();
      router.push(path);
      router.refresh();
    },
    [id, itemName, mutateAsync, path, refresh, router],
  );

  return {
    data: itemQuery.data ?? null,
    loading: Boolean(id) && itemQuery.isPending,
    handleSubmit,
  };
}
