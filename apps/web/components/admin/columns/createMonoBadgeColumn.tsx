import type { Column } from "@/components/admin/layout/adminTableTypes";

export function createMonoBadgeColumn<T extends Record<string, unknown>>(
  accessorKey: keyof T & string,
  header: string,
): Column<T> {
  return {
    header,
    accessorKey,
    sortable: true,
    cell: (row: T) => (
      <span className="inline-flex rounded bg-muted px-2 py-1 font-mono text-xs md:whitespace-nowrap">
        {String(row[accessorKey] ?? "")}
      </span>
    ),
  };
}
