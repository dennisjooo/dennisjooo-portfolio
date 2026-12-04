import { useState } from "react";
import { LinkIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useDragReorder } from "@/components/admin/hooks/useDragReorder";
import { AutoResizeTextarea } from "@/components/admin/shared/AutoResizeTextarea";
import { DragGripHandle } from "@/components/admin/shared/DragGripHandle";
import { formStyles } from "@/components/admin/shared/formStyles";
import type { Blog } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

type Link = NonNullable<Blog["links"]>[number];

const EMPTY_LINK: Link = { text: "", url: "" };

export function LinkManager({
  value,
  onChange,
}: {
  value: Link[];
  onChange: (next: Link[]) => void;
}) {
  const [draft, setDraft] = useState(EMPTY_LINK);
  const drag = useDragReorder({
    items: value,
    onReorder: onChange,
    rowSelector: "[data-link-row]",
  });
  const movable = value.length > 1;

  const addDraft = () => {
    if (!draft.text || !draft.url) return;
    onChange([...value, draft]);
    setDraft(EMPTY_LINK);
  };

  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <label className={formStyles.label}>Related Links</label>
      </div>
      {movable && (
        <p className="mb-3 text-xs text-muted-foreground">
          Drag the grip to reorder links.
        </p>
      )}
      <div className="space-y-3 rounded-lg border border-border/50 bg-muted/30 p-4">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Label (e.g. GitHub)"
            value={draft.text}
            onChange={(e) => setDraft({ ...draft, text: e.target.value })}
            className={cn(formStyles.input, "py-2 text-sm")}
          />
          <input
            type="text"
            placeholder="https://..."
            value={draft.url}
            onChange={(e) => setDraft({ ...draft, url: e.target.value })}
            className={cn(formStyles.input, "py-2 text-sm")}
          />
          <button
            type="button"
            onClick={addDraft}
            className="rounded-lg bg-primary p-2 text-primary-foreground transition-opacity hover:opacity-90"
          >
            <LinkIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3">
          {value.map((link, index) => {
            const { isDragging, isDragOver } = drag.rowState(index);

            return (
              <div
                key={index}
                data-link-row
                className={cn(
                  "flex items-stretch gap-2 rounded-md border border-border/50 bg-background p-2 transition-colors duration-200",
                  isDragging && "bg-muted/50 opacity-50",
                  isDragOver && "ring-2 ring-primary",
                )}
                {...drag.rowProps(index)}
              >
                {movable && <DragGripHandle {...drag.gripProps(index)} />}
                <span className="w-6 shrink-0 self-center text-right font-mono text-sm text-muted-foreground">
                  {index + 1}.
                </span>
                <div className="min-w-0 flex-1 space-y-2">
                  <input
                    type="text"
                    placeholder="Label"
                    value={link.text}
                    onChange={(e) =>
                      onChange(
                        value.with(index, { ...link, text: e.target.value }),
                      )
                    }
                    className={cn(formStyles.input, "py-2 text-sm")}
                  />
                  <AutoResizeTextarea
                    placeholder="https://..."
                    value={link.url}
                    onValueChange={(url) =>
                      onChange(value.with(index, { ...link, url }))
                    }
                    className={cn(
                      formStyles.input,
                      "min-h-10 py-2 font-mono text-sm",
                    )}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onChange(value.filter((_, i) => i !== index))}
                  className="shrink-0 self-center p-2 text-muted-foreground transition-colors hover:text-destructive"
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              </div>
            );
          })}
          {value.length === 0 && (
            <p className="py-2 text-center text-xs text-muted-foreground">
              No links added yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
