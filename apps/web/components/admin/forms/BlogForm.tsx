"use client";

import type { Blog } from "@/lib/db/schema";
import { EyeIcon } from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";
import { formStyles } from "@/components/admin/shared/formStyles";
import { useBlogForm } from "@/components/admin/hooks/useBlogForm";
import { BlogCoverImageField } from "./BlogCoverImageField";
import { BlogFormMetadataFields } from "./BlogFormMetadataFields";
import { LinkManager } from "./LinkManager";
import { MarkdownEditor } from "@/components/admin/editors/MarkdownEditor";
import { BusyLabel } from "@/components/loader/BusyLabel";
import { ContactLoader } from "@/components/loader/ContactLoader";

interface BlogFormProps {
  initialData?: Blog;
  onSubmit: (data: Partial<Blog>) => Promise<void>;
}

export function BlogForm({ initialData, onSubmit }: BlogFormProps) {
  const {
    formData,
    setField,
    setTitle,
    setSlug,
    editorMode,
    setEditorMode,
    loading,
    previewing,
    uploading,
    canUploadImages,
    textareaRef,
    onCoverFileChange,
    insertImageToMarkdown,
    handlePreview,
    handleSubmit,
  } = useBlogForm({ initialData, onSubmit });

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        formStyles.panel,
        "space-y-8",
        editorMode === "split" ? "max-w-7xl" : "max-w-4xl",
      )}
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <BlogFormMetadataFields
          formData={formData}
          setField={setField}
          setTitle={setTitle}
          setSlug={setSlug}
        />
        <div className="space-y-6">
          <BlogCoverImageField
            imageUrl={formData.imageUrl}
            uploading={uploading}
            canUploadImages={canUploadImages}
            onUrlChange={(url) => setField("imageUrl", url)}
            onFileChange={onCoverFileChange}
          />
        </div>
      </div>

      <LinkManager
        value={formData.links || []}
        onChange={(links) => setField("links", links)}
      />

      <MarkdownEditor
        content={formData.blogPost || ""}
        onContentChange={(content) => setField("blogPost", content)}
        editorMode={editorMode}
        onEditorModeChange={setEditorMode}
        canUploadImages={canUploadImages}
        onInsertImage={insertImageToMarkdown}
        textareaRef={textareaRef}
      />

      <div className="flex items-center justify-between border-t border-border/50 pt-4">
        <button
          type="button"
          onClick={handlePreview}
          disabled={previewing || !formData.title}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
        >
          <EyeIcon className="h-4 w-4" />
          {previewing ? <ContactLoader size="xs" /> : null}
          {previewing ? "Creating Preview..." : "Preview"}
        </button>
        <button
          type="submit"
          disabled={loading || uploading}
          className="rounded-sm bg-primary px-8 py-3 font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          <BusyLabel busy={loading}>
            {loading
              ? "Uploading & Saving..."
              : formData.status === "draft"
                ? "Save Draft"
                : formData.status === "scheduled"
                  ? "Schedule Post"
                  : "Publish Content"}
          </BusyLabel>
        </button>
      </div>
    </form>
  );
}
