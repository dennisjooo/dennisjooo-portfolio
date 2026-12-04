"use client";

import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import type { AdminFilter } from "@/components/admin/hooks/adminEntities";
import { formStyles } from "@/components/admin/shared/formStyles";
import { Select } from "@/components/admin/shared/Select";

export function AdminListToolbar({
  searchPlaceholder,
  filterDefinitions,
  searchQuery,
  filters,
  onSearch,
  onFilter,
}: {
  searchPlaceholder: string;
  filterDefinitions: readonly AdminFilter[];
  searchQuery: string;
  filters: Record<string, string>;
  onSearch: (query: string) => void;
  onFilter: (key: string, value: string) => void;
}) {
  return (
    <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
      <div className="relative w-full flex-1 sm:max-w-xs">
        <MagnifyingGlassIcon className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder={searchPlaceholder}
          value={searchQuery}
          onChange={(e) => onSearch(e.target.value)}
          className={formStyles.searchInput}
        />
      </div>
      <div className="flex items-center gap-2">
        {filterDefinitions.map((filter) => (
          <Select
            key={filter.key}
            size="compact"
            aria-label={filter.ariaLabel}
            value={filters[filter.key] || ""}
            onChange={(value) => onFilter(filter.key, value)}
            options={[{ value: "", label: filter.allLabel }, ...filter.options]}
          />
        ))}
      </div>
    </div>
  );
}
