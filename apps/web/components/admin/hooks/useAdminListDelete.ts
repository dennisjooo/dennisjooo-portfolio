"use client";

import { useState, useCallback } from "react";
import { siteToast } from "@/lib/ui/siteToast";
import { useTRPCClient } from "@/lib/trpc/client";
import { deleteAdminItem, type AdminListEntity } from "./adminEntities";

interface UseAdminListDeleteOptions {
  entity: AdminListEntity;
  itemName: string;
  deleteSuccessMessage?: string;
  refresh: () => Promise<void>;
}

export function useAdminListDelete({
  entity,
  itemName,
  deleteSuccessMessage,
  refresh,
}: UseAdminListDeleteOptions) {
  const trpcClient = useTRPCClient();
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    id: null as string | null,
    loading: false,
  });
  const [bulkDeleteMode, setBulkDeleteMode] = useState(false);

  const handleDelete = useCallback((id: string) => {
    setBulkDeleteMode(false);
    setDeleteDialog({ open: true, id, loading: false });
  }, []);

  const confirmDelete = useCallback(async () => {
    const { id } = deleteDialog;
    if (!id) return;

    const successMsg =
      deleteSuccessMessage ||
      `${itemName.charAt(0).toUpperCase() + itemName.slice(1)} deleted successfully`;
    setDeleteDialog((prev) => ({ ...prev, loading: true }));

    try {
      await deleteAdminItem(trpcClient, entity, id);
      await refresh();
      siteToast.success(successMsg);
    } catch (error) {
      console.error("Error deleting:", error);
      siteToast.error("Failed to delete");
    } finally {
      setDeleteDialog({ open: false, id: null, loading: false });
    }
  }, [
    deleteDialog,
    deleteSuccessMessage,
    entity,
    itemName,
    refresh,
    trpcClient,
  ]);

  const cancelDelete = useCallback(() => {
    setDeleteDialog({ open: false, id: null, loading: false });
    setBulkDeleteMode(false);
  }, []);

  const handleBulkDelete = useCallback((selectedIds: Set<string>) => {
    if (selectedIds.size === 0) return;
    setBulkDeleteMode(true);
    setDeleteDialog({ open: true, id: null, loading: false });
  }, []);

  const confirmBulkDelete = useCallback(
    async (selectedIds: Set<string>, clearSelection: () => void) => {
      if (selectedIds.size === 0) return;
      setDeleteDialog((prev) => ({ ...prev, loading: true }));

      try {
        const results = await Promise.allSettled(
          Array.from(selectedIds).map((id) =>
            deleteAdminItem(trpcClient, entity, id),
          ),
        );
        const successCount = results.filter(
          (r) => r.status === "fulfilled",
        ).length;

        if (successCount > 0) {
          siteToast.success(
            `${successCount} ${itemName}${successCount > 1 ? "s" : ""} deleted`,
          );
          await refresh();
        }
        if (successCount < selectedIds.size) {
          siteToast.error(
            `${selectedIds.size - successCount} failed to delete`,
          );
        }
      } catch (error) {
        console.error("Bulk delete error:", error);
        siteToast.error("Something went wrong");
      } finally {
        setDeleteDialog({ open: false, id: null, loading: false });
        setBulkDeleteMode(false);
        clearSelection();
      }
    },
    [entity, itemName, refresh, trpcClient],
  );

  return {
    deleteDialog,
    bulkDeleteMode,
    handleDelete,
    confirmDelete,
    cancelDelete,
    handleBulkDelete,
    confirmBulkDelete,
  };
}
