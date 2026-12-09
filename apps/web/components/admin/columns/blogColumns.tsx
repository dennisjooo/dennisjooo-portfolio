import { ADMIN_ENTITIES } from "@/components/admin/hooks/adminEntities";
import type { Column } from "@/components/admin/layout/adminTableTypes";
import {
  BLOG_STATUS_LABELS,
  BLOG_STATUS_STYLES,
  BLOG_TYPE_LABELS,
} from "@/lib/constants/blogStatus";
import type { Blog } from "@/lib/db/schema";
import { createActionsColumn } from "./createActionsColumn";
import { createTimestampColumn } from "./createTimestampColumn";

export function createBlogColumns(
  handleDelete: (id: string) => void,
): Column<Blog>[] {
  return [
    {
      header: "Title",
      accessorKey: "title",
      sortable: true,
      primary: true,
      cell: (row: Blog) => (
        <span className="font-semibold text-foreground">{row.title}</span>
      ),
    },
    {
      header: "Type",
      accessorKey: "type",
      sortable: true,
      cell: (row: Blog) => (
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
            row.type === "project"
              ? "bg-secondary text-foreground dark:bg-secondary/40 dark:text-foreground"
              : "bg-accent/20 text-foreground dark:bg-accent/25 dark:text-foreground"
          }`}
        >
          {BLOG_TYPE_LABELS[row.type]}
        </span>
      ),
    },
    {
      header: "Status",
      accessorKey: "status",
      sortable: true,
      cell: (row: Blog) => {
        return (
          <div className="flex flex-col gap-1">
            <span
              className={`inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${BLOG_STATUS_STYLES[row.status]}`}
            >
              {BLOG_STATUS_LABELS[row.status]}
            </span>
            {row.status === "scheduled" && row.publishAt && (
              <span className="text-[10px] text-muted-foreground">
                {new Date(row.publishAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            )}
          </div>
        );
      },
    },
    createTimestampColumn<Blog>("createdAt", "Created"),
    createTimestampColumn<Blog>("updatedAt", "Updated"),
    createActionsColumn<Blog>(ADMIN_ENTITIES.blogs.path, handleDelete),
  ];
}
