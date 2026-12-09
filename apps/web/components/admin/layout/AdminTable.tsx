"use client";

import { AdminTablePagination } from "./AdminTablePagination";
import { AdminTableMobileCards } from "./AdminTableMobileCards";
import { AdminTableDesktop } from "./AdminTableDesktop";
import { useAdminTableReorder } from "./useAdminTableReorder";
import type { Column } from "./adminTableTypes";
import { ContactLoader } from "@/components/loader/ContactLoader";

interface AdminTableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  enableReorder?: boolean;
  onReorder?: (rows: T[]) => void | Promise<void>;
  enableSelect?: boolean;
  selectedIds?: Set<string>;
  onToggleSelect?: (id: string) => void;
  onToggleSelectAll?: () => void;
  sortBy?: string | null;
  sortOrder?: "asc" | "desc" | null;
  onSortChange?: (key: string) => void;
}

export function AdminTable<T extends { id?: string | number }>({
  columns,
  data,
  isLoading,
  currentPage,
  totalPages,
  onPageChange,
  enableReorder = false,
  onReorder,
  enableSelect,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  sortBy,
  sortOrder,
  onSortChange,
}: AdminTableProps<T>) {
  const { rows, drag } = useAdminTableReorder(data, enableReorder, onReorder);

  const getCellValue = (row: T, col: Column<T>) => {
    if (col.cell) return col.cell(row);
    if (col.accessorKey) return String(row[col.accessorKey] ?? "");
    return "";
  };

  if (isLoading) {
    return (
      <div className="flex h-64 w-full flex-col items-center justify-center gap-4 rounded-lg border border-border bg-card/30 text-muted-foreground">
        <ContactLoader size="md" />
        <div role="status" className="font-mono text-sm">
          Loading Data stream...
        </div>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="content-in flex h-40 w-full items-center justify-center rounded-lg border border-border bg-card/30">
        <div className="font-mono text-sm text-muted-foreground">
          No records found in database.
        </div>
      </div>
    );
  }

  const sharedProps = {
    rows,
    columns,
    enableReorder,
    enableSelect,
    selectedIds,
    drag,
    onToggleSelect,
    getCellValue,
  };

  return (
    <div className="content-in w-full max-w-full space-y-4">
      <AdminTableMobileCards {...sharedProps} />
      <AdminTableDesktop
        {...sharedProps}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onToggleSelectAll={onToggleSelectAll}
        onSortChange={onSortChange}
      />
      <AdminTablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </div>
  );
}
