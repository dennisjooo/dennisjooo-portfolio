"use client";

import type { AdminEntityKey } from "./adminEntities";
import { useAdminListDelete } from "./useAdminListDelete";
import { useAdminListFetch } from "./useAdminListFetch";
import { useAdminListSelection } from "./useAdminListSelection";

const PAGE_SIZE = 10;

export function useAdminList<T extends { id: string }>(entity: AdminEntityKey) {
  const list = useAdminListFetch<T>(entity, PAGE_SIZE);
  const selection = useAdminListSelection(list.items);
  const deletion = useAdminListDelete({
    entity,
    selectedIds: selection.selectedIds,
    clearSelection: selection.clearSelection,
    refresh: list.refresh,
  });
  return { ...list, ...selection, ...deletion };
}

export type AdminListState<T extends { id: string }> = ReturnType<
  typeof useAdminList<T>
>;
