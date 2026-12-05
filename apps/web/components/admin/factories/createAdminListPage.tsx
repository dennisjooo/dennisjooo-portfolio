"use client";

import type { ReactNode } from "react";
import { AdminListToolbar } from "@/components/admin/AdminListToolbar";
import {
  adminEntity,
  type AdminEntityKey,
} from "@/components/admin/hooks/adminEntities";
import {
  useAdminList,
  type AdminListState,
} from "@/components/admin/hooks/useAdminList";
import { AdminTable } from "@/components/admin/layout/AdminTable";
import type { Column } from "@/components/admin/layout/adminTableTypes";
import { AdminPageHeader } from "@/components/admin/shared/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/shared/ConfirmDialog";

interface AdminListPageConfig<T extends { id: string; order?: number | null }> {
  entity: AdminEntityKey;
  title: string;
  titleAccent: string;
  subtitle: string;
  actionLabel: string;
  countNoun?: string;
  spacing?: "default" | "compact";
  enableSelect?: boolean;
  createColumns: (handleDelete: (id: string) => void) => Column<T>[];
  bulkActions?: (list: AdminListState<T>) => ReactNode;
}

function titleCase(text: string) {
  return text.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function deleteCopy(itemName: string, count: number | null) {
  const plural = count !== null && count > 1 ? "s" : "";
  const subject =
    count === null ? `this ${itemName}` : `${count} ${itemName}${plural}`;
  return {
    title: `Delete ${count === null ? "" : `${count} `}${titleCase(itemName)}${plural}`,
    description: `Are you sure you want to delete ${subject}? This action cannot be undone.`,
  };
}

export function createAdminListPage<
  T extends { id: string; order?: number | null },
>({
  entity,
  title,
  titleAccent,
  subtitle,
  actionLabel,
  countNoun,
  spacing = "default",
  enableSelect = false,
  createColumns,
  bulkActions,
}: AdminListPageConfig<T>) {
  const { path, itemName, searchPlaceholder, filters } = adminEntity(entity);

  return function AdminListPage() {
    const list = useAdminList<T>(entity);
    const { deleteDialog, totalItems, reorderable } = list;
    const bulk = bulkActions?.(list);
    // Dragging saves the displayed order, so it only makes sense in the stored one.
    const canDrag = reorderable && !list.sortBy;

    return (
      <div className={spacing === "compact" ? "space-y-6" : "space-y-8"}>
        <AdminPageHeader
          title={title}
          titleAccent={titleAccent}
          subtitle={
            countNoun && totalItems
              ? `${subtitle} · ${totalItems} ${countNoun}`
              : subtitle
          }
          actionHref={`${path}/new`}
          actionLabel={actionLabel}
        />

        {searchPlaceholder ? (
          <div className="relative z-20">
            <AdminListToolbar
              searchPlaceholder={searchPlaceholder}
              filterDefinitions={filters ?? []}
              searchQuery={list.searchQuery}
              filters={list.filters}
              onSearch={list.handleSearch}
              onFilter={list.handleFilter}
            />
          </div>
        ) : null}
        {bulk ? <div className="relative z-20">{bulk}</div> : null}

        <AdminTable
          columns={createColumns(list.handleDelete)}
          data={list.items}
          isLoading={list.loading}
          currentPage={reorderable ? 1 : list.currentPage}
          totalPages={list.totalPages}
          onPageChange={list.handlePageChange}
          enableReorder={canDrag}
          onReorder={canDrag ? list.handleReorder : undefined}
          enableSelect={enableSelect}
          selectedIds={list.selectedIds}
          onToggleSelect={list.toggleSelect}
          onToggleSelectAll={list.toggleSelectAll}
          sortBy={list.sortBy}
          sortOrder={list.sortOrder}
          onSortChange={list.handleSort}
        />

        {canDrag && (
          <p className="font-mono text-xs text-muted-foreground">
            Drag the grip in the Order column to reorder. Lower numbers appear
            first.
          </p>
        )}

        <ConfirmDialog
          open={deleteDialog.open}
          {...deleteCopy(
            itemName,
            deleteDialog.id ? null : list.selectedIds.size,
          )}
          confirmLabel="Delete"
          variant="danger"
          loading={deleteDialog.loading}
          onConfirm={list.confirmDelete}
          onCancel={list.cancelDelete}
        />
      </div>
    );
  };
}
