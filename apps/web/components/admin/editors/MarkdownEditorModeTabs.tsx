import {
  DocumentPlusIcon,
  EyeIcon,
  PencilSquareIcon,
  ViewColumnsIcon,
} from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";
import type { EditorMode } from "./MarkdownEditor";

const MODES: {
  mode: EditorMode;
  label: string;
  Icon: typeof EyeIcon;
  className?: string;
}[] = [
  { mode: "write", label: "Write", Icon: PencilSquareIcon },
  { mode: "preview", label: "Preview", Icon: EyeIcon },
  {
    mode: "split",
    label: "Split",
    Icon: ViewColumnsIcon,
    className: "hidden md:flex",
  },
];

interface MarkdownEditorModeTabsProps {
  editorMode: EditorMode;
  onEditorModeChange: (mode: EditorMode) => void;
  canUploadImages: boolean;
  onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function MarkdownEditorModeTabs({
  editorMode,
  onEditorModeChange,
  canUploadImages,
  onImageUpload,
}: MarkdownEditorModeTabsProps) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/30 p-0.5">
        {MODES.map(({ mode, label, Icon, className }) => (
          <button
            key={mode}
            type="button"
            onClick={() => onEditorModeChange(mode)}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              editorMode === mode
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
              className,
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {editorMode !== "preview" && (
        <label
          title={
            !canUploadImages ? "Add a title to enable image uploads" : undefined
          }
          className={cn(
            "flex items-center gap-2 text-xs",
            canUploadImages
              ? "cursor-pointer text-primary hover:underline"
              : "pointer-events-none text-muted-foreground/50",
          )}
        >
          <DocumentPlusIcon className="h-4 w-4" />
          <span>Add Image</span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={onImageUpload}
            disabled={!canUploadImages}
            className="hidden"
          />
        </label>
      )}
    </div>
  );
}
