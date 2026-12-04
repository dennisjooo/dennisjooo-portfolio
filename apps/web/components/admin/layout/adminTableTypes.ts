import type { ReactNode } from "react";
import type { useDragReorder } from "@/components/admin/hooks/useDragReorder";

export interface Column<T> {
  header: string;
  accessorKey?: keyof T;
  cell?: (row: T) => ReactNode;
  className?: string;
  primary?: boolean;
  isActions?: boolean;
  sortable?: boolean;
}

export interface AdminRowsProps<T> {
  rows: T[];
  columns: Column<T>[];
  enableReorder: boolean;
  enableSelect?: boolean;
  selectedIds?: Set<string>;
  onToggleSelect?: (id: string) => void;
  drag: ReturnType<typeof useDragReorder<T>>;
  getCellValue: (row: T, col: Column<T>) => ReactNode;
}
