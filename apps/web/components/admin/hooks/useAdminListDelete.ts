"use client";

import { useState } from "react";
import { siteToast } from "@/lib/ui/siteToast";
import { useTRPCClient } from "@/lib/trpc/client";
import { capitalize } from "@/lib/utils";
import { adminEntity, type AdminEntityKey } from "./adminEntities";

/** `id` is the row being deleted, or null for the current selection. */
type Target = { id: string | null };

export function useAdminListDelete({
  entity,
  selectedIds,
  clearSelection,
  refresh,
}: {
  entity: AdminEntityKey;
  selectedIds: Set<string>;
  clearSelection: () => void;
  refresh: () => Promise<void>;
}) {
  const trpcClient = useTRPCClient();
  const { itemName, remove } = adminEntity(entity);
  const [target, setTarget] = useState<Target | null>(null);
  const [loading, setLoading] = useState(false);

  const confirmDelete = async () => {
    if (!target || !remove) return;
    const ids = target.id ? [target.id] : [...selectedIds];
    setLoading(true);
    try {
      const results = await Promise.allSettled(
        ids.map((id) => remove(trpcClient, id)),
      );
      const failed = results.filter((r) => r.status === "rejected");
      const deleted = ids.length - failed.length;
      if (deleted > 0) {
        siteToast.success(
          target.id
            ? `${capitalize(itemName)} deleted successfully`
            : `${deleted} ${itemName}${deleted > 1 ? "s" : ""} deleted`,
        );
        await refresh();
      }
      if (failed.length > 0) {
        console.error("Delete failed:", failed);
        siteToast.error(
          target.id ? "Failed to delete" : `${failed.length} failed to delete`,
        );
      }
    } finally {
      setLoading(false);
      if (!target.id) clearSelection();
      setTarget(null);
    }
  };

  return {
    deleteDialog: { open: target !== null, id: target?.id ?? null, loading },
    handleDelete: (id: string) => setTarget({ id }),
    handleBulkDelete: () => {
      if (selectedIds.size > 0) setTarget({ id: null });
    },
    confirmDelete,
    cancelDelete: () => setTarget(null),
  };
}
