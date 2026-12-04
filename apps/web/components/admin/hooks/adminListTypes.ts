import type { AdminListEntity } from "./adminEntities";

export type { AdminListEntity };

export interface UseAdminListOptions {
  entity: AdminListEntity;
  pageSize?: number;
  /** Values the ?status= filter accepts. Defaults to the blog statuses. */
  statuses?: readonly string[];
  enableReorder?: boolean;
  deleteSuccessMessage?: string;
  itemName?: string;
}

export interface DeleteDialogState {
  open: boolean;
  id: string | null;
  loading: boolean;
}

export interface UseAdminListReturn<T> {
  items: T[];
  loading: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  searchQuery: string;
  filters: Record<string, string>;
  sortBy: string | null;
  sortOrder: "asc" | "desc" | null;
  selectedIds: Set<string>;
  deleteDialog: DeleteDialogState;
  handlePageChange: (page: number) => void;
  handleSearch: (query: string) => void;
  handleFilter: (key: string, value: string) => void;
  handleSort: (key: string) => void;
  handleDelete: (id: string) => void;
  confirmDelete: () => Promise<void>;
  cancelDelete: () => void;
  handleBulkDelete: () => void;
  confirmBulkDelete: () => Promise<void>;
  toggleSelect: (id: string) => void;
  toggleSelectAll: () => void;
  clearSelection: () => void;
  handleReorder: (nextItems: T[]) => Promise<void>;
  refresh: (showLoading?: boolean) => Promise<void>;
}
