import type { Column } from "@/components/admin/layout/adminTableTypes";
import Link from "next/link";
import { PencilSquareIcon, TrashIcon } from "@heroicons/react/24/outline";

export function createActionsColumn<T extends { id: string }>(
  entityPath: string,
  handleDelete: (id: string) => void,
): Column<T> {
  return {
    header: "Actions",
    className: "text-right",
    isActions: true,
    cell: (row: T) => (
      <div className="flex items-center justify-end gap-3">
        <Link
          href={`${entityPath}/${row.id}`}
          className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent/10 hover:text-accent"
          aria-label="Edit"
        >
          <PencilSquareIcon className="h-4 w-4" />
        </Link>
        <button
          type="button"
          onClick={() => handleDelete(row.id)}
          className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          aria-label="Delete"
        >
          <TrashIcon className="h-4 w-4" />
        </button>
      </div>
    ),
  };
}
