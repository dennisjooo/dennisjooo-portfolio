import { DragGripHandle } from "@/components/admin/shared/DragGripHandle";
import { cn } from "@/lib/utils";
import type { AdminRowsProps } from "./adminTableTypes";

export function AdminTableMobileCards<T extends { id?: string | number }>({
  rows,
  columns,
  enableReorder,
  enableSelect,
  selectedIds,
  onToggleSelect,
  drag,
  getCellValue,
}: AdminRowsProps<T>) {
  const primaryColumn = columns.find((col) => col.primary) || columns[0];
  const actionsColumn = columns.find((col) => col.isActions);
  const detailColumns = columns.filter(
    (col) => col !== primaryColumn && col !== actionsColumn,
  );

  return (
    <div className="space-y-3 md:hidden">
      {rows.map((row, rowIdx) => {
        const { isDragging, isDragOver } = drag.rowState(rowIdx);

        return (
          <div
            key={row.id || rowIdx}
            data-card
            className={cn(
              "flex items-stretch gap-2 rounded-lg border border-border bg-card/30 p-4 transition-colors duration-200",
              isDragging && "bg-muted/50 opacity-50",
              isDragOver && "ring-2 ring-primary",
            )}
            {...drag.rowProps(rowIdx)}
          >
            {enableReorder && <DragGripHandle {...drag.gripProps(rowIdx)} />}
            <div className="min-w-0 flex-1">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  {enableSelect && (
                    <input
                      type="checkbox"
                      checked={selectedIds?.has(String(row.id)) ?? false}
                      onChange={() => onToggleSelect?.(String(row.id))}
                      className="shrink-0 self-center rounded border-border accent-primary"
                    />
                  )}
                  <div className="min-w-0 flex-1 font-sans text-sm text-foreground">
                    {getCellValue(row, primaryColumn)}
                  </div>
                </div>
                {actionsColumn && (
                  <div className="shrink-0">
                    {getCellValue(row, actionsColumn)}
                  </div>
                )}
              </div>

              {detailColumns.length > 0 && (
                <div className="space-y-2 border-t border-border/30 pt-3">
                  {detailColumns.map((col, colIdx) => (
                    <div
                      key={colIdx}
                      className="flex items-center justify-between gap-4 text-sm"
                    >
                      <span className="shrink-0 font-mono text-xs text-muted-foreground">
                        {col.header}
                      </span>
                      <div className="text-right font-sans text-foreground">
                        {getCellValue(row, col)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
