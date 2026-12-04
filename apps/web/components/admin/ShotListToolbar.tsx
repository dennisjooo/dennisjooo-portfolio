"use client";

import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { formStyles } from "@/components/admin/shared/formStyles";
import { Select } from "@/components/admin/shared/Select";
import { SHOT_COPY, STATUS_LABELS } from "@/components/shots/shot-copy";
import { RECORD_STATUSES } from "@/schemas/record-status";

interface ShotListToolbarProps {
  searchQuery: string;
  filters: Record<string, string>;
  onSearch: (query: string) => void;
  onFilter: (key: string, value: string) => void;
}

export function ShotListToolbar({
  searchQuery,
  filters,
  onSearch,
  onFilter,
}: ShotListToolbarProps) {
  return (
    <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
      <div className="relative w-full flex-1 sm:max-w-xs">
        <MagnifyingGlassIcon className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search title or place..."
          value={searchQuery}
          onChange={(e) => onSearch(e.target.value)}
          className={formStyles.searchInput}
        />
      </div>
      <Select
        size="compact"
        aria-label={SHOT_COPY.admin.statusFilterLabel}
        value={filters.status || ""}
        onChange={(value) => onFilter("status", value)}
        options={[
          { value: "", label: "All statuses" },
          ...RECORD_STATUSES.map((status) => ({
            value: status,
            label: STATUS_LABELS[status],
          })),
        ]}
      />
    </div>
  );
}
