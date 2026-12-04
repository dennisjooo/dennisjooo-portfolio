"use client";

import { PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import { formStyles } from "@/components/admin/shared/formStyles";
import { AutoResizeTextarea } from "@/components/admin/shared/AutoResizeTextarea";
import { DragGripHandle } from "@/components/admin/shared/DragGripHandle";
import { cn } from "@/lib/utils";
import { useDragReorder } from "@/components/admin/hooks/useDragReorder";

export function ResponsibilityList({
  value,
  onChange,
}: {
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const drag = useDragReorder({
    items: value,
    onReorder: onChange,
    rowSelector: "[data-responsibility-row]",
  });
  const movable = value.length > 1;

  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <label className={formStyles.label}>Responsibilities</label>
        <button
          type="button"
          onClick={() => onChange([...value, ""])}
          className="inline-flex items-center gap-1 text-xs text-accent transition-colors hover:text-accent/80"
        >
          <PlusIcon className="h-4 w-4" />
          Add Item
        </button>
      </div>
      {movable && (
        <p className="mb-3 text-xs text-muted-foreground">
          Drag the grip to reorder items.
        </p>
      )}
      <div className="space-y-3">
        {value.map((item, index) => {
          const { isDragging, isDragOver } = drag.rowState(index);

          return (
            <div
              key={index}
              data-responsibility-row
              className={cn(
                "flex items-stretch gap-2 rounded-lg transition-colors duration-200",
                isDragging && "bg-muted/50 opacity-50",
                isDragOver && "ring-2 ring-primary",
              )}
              {...drag.rowProps(index)}
            >
              {movable && <DragGripHandle {...drag.gripProps(index)} />}
              <span className="w-6 shrink-0 self-center text-right font-mono text-sm text-muted-foreground">
                {index + 1}.
              </span>
              <AutoResizeTextarea
                className={cn(formStyles.input, "min-h-18")}
                placeholder="Describe a responsibility or achievement..."
                value={item}
                onValueChange={(next) => onChange(value.with(index, next))}
              />
              {movable && (
                <button
                  type="button"
                  onClick={() => onChange(value.filter((_, i) => i !== index))}
                  className="shrink-0 self-center p-2 text-muted-foreground transition-colors hover:text-destructive"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
