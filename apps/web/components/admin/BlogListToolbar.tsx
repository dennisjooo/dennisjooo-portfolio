"use client";

import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { formStyles } from "@/components/admin/shared/formStyles";
import { Select } from "@/components/admin/shared/Select";
import { BLOG_STATUS_LABELS } from "@/lib/constants/blogStatus";
import { BLOG_STATUSES, BLOG_TYPES } from "@/lib/types/blog";

interface BlogListToolbarProps {
  searchQuery: string;
  filters: Record<string, string>;
  onSearch: (query: string) => void;
  onFilter: (key: string, value: string) => void;
}

export function BlogListToolbar({
  searchQuery,
  filters,
  onSearch,
  onFilter,
}: BlogListToolbarProps) {
  return (
    <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
      <div className="relative w-full flex-1 sm:max-w-xs">
        <MagnifyingGlassIcon className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search by title..."
          value={searchQuery}
          onChange={(e) => onSearch(e.target.value)}
          className={formStyles.searchInput}
        />
      </div>
      <div className="flex items-center gap-2">
        <Select
          size="compact"
          aria-label="Filter by type"
          value={filters.type || ""}
          onChange={(value) => onFilter("type", value)}
          options={[
            { value: "", label: "All types" },
            ...BLOG_TYPES.map((type) => ({
              value: type,
              label: type === "project" ? "Project" : "Blog",
            })),
          ]}
        />
        <Select
          size="compact"
          aria-label="Filter by status"
          value={filters.status || ""}
          onChange={(value) => onFilter("status", value)}
          options={[
            { value: "", label: "All statuses" },
            ...BLOG_STATUSES.map((status) => ({
              value: status,
              label: BLOG_STATUS_LABELS[status],
            })),
          ]}
        />
      </div>
    </div>
  );
}
