"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { siteToast } from "@/lib/ui/siteToast";
import { useTRPCClient } from "@/lib/trpc/client";
import {
  createAdminItem,
  fetchAdminItem,
  updateAdminItem,
  type AdminListEntity,
} from "./adminEntities";

interface UseAdminFormOptions<T> {
  entity: AdminListEntity;
  id?: string;
  redirectTo: string;
  itemName?: string;
  onSuccess?: (data: T) => void;
}

interface UseAdminFormReturn<T> {
  data: T | null;
  loading: boolean;
  submitting: boolean;
  handleSubmit: (formData: Partial<T>) => Promise<void>;
}

export function useAdminForm<T>({
  entity,
  id,
  redirectTo,
  itemName = "item",
  onSuccess,
}: UseAdminFormOptions<T>): UseAdminFormReturn<T> {
  const router = useRouter();
  const trpcClient = useTRPCClient();
  const isEditing = Boolean(id);

  const itemQuery = useQuery({
    queryKey: ["admin", entity, "item", id],
    queryFn: async () => (await fetchAdminItem(trpcClient, entity, id!)) as T,
    enabled: isEditing,
  });

  const saveMutation = useMutation({
    mutationFn: async (formData: Partial<T>) => {
      const payload = formData as Record<string, unknown>;
      if (isEditing && id) {
        return (await updateAdminItem(trpcClient, entity, id, payload)) as T;
      }
      return (await createAdminItem(trpcClient, entity, payload)) as T;
    },
  });

  useEffect(() => {
    if (!itemQuery.isError) return;
    siteToast.error(
      `${itemName.charAt(0).toUpperCase() + itemName.slice(1)} not found`,
    );
    router.push(redirectTo);
  }, [itemName, itemQuery.isError, redirectTo, router]);

  const handleSubmit = useCallback(
    async (formData: Partial<T>) => {
      try {
        const result = await saveMutation.mutateAsync(formData);
        const successMsg = `${itemName.charAt(0).toUpperCase() + itemName.slice(1)} ${isEditing ? "updated" : "created"} successfully`;
        siteToast.success(successMsg);
        onSuccess?.(result as T);
        router.push(redirectTo);
        router.refresh();
      } catch (error) {
        console.error("Error:", error);
        siteToast.error(`Failed to save ${itemName}`);
      }
    },
    [isEditing, itemName, onSuccess, redirectTo, router, saveMutation],
  );

  return {
    data: itemQuery.data ?? null,
    loading: isEditing && itemQuery.isPending,
    submitting: saveMutation.isPending,
    handleSubmit,
  };
}
