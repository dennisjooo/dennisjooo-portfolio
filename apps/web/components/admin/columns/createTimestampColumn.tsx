import type { Column } from "@/components/admin/layout/adminTableTypes";
import { formatRelativeTime } from "@/lib/utils/relativeTime";

type TimestampRow = {
  createdAt?: Date | string | null;
  updatedAt?: Date | string | null;
};

export function createTimestampColumn<T extends TimestampRow>(
  accessorKey: "createdAt" | "updatedAt",
  header: string,
): Column<T> {
  return {
    header,
    accessorKey,
    sortable: true,
    cell: (row: T) => {
      const value = row[accessorKey];
      return (
        <span
          className="text-xs text-muted-foreground"
          title={value ? new Date(value).toLocaleString() : undefined}
        >
          {value ? formatRelativeTime(value) : null}
        </span>
      );
    },
  };
}
