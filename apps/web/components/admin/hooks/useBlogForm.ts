"use client";

import { useState, useRef, useEffect } from "react";
import type { Blog } from "@/lib/db/schema";
import { blogFolder } from "@/lib/storage/paths";
import { createUrlSlug, resolveBlogSlug } from "@/lib/utils/urlHelpers";
import { toPreviewSlug } from "@/lib/utils/blogPreview";
import type { EditorMode } from "@/components/admin/editors/MarkdownEditor";
import { useTRPCClient } from "@/lib/trpc/client";
import { useFormDirty } from "./unsavedChanges";
import { useBlogFormActions } from "./useBlogFormActions";
import { useBlogFormMarkdownImages } from "./useBlogFormMarkdownImages";
import { useImageUpload } from "./useImageUpload";

interface UseBlogFormOptions {
  initialData?: Blog;
  onSubmit: (data: Partial<Blog>) => Promise<void>;
}

export function useBlogForm({ initialData, onSubmit }: UseBlogFormOptions) {
  const trpcClient = useTRPCClient();
  const [formData, setFormData] = useState<Partial<Blog>>({
    title: initialData?.title || "",
    description: initialData?.description || "",
    type: initialData?.type || "blog",
    date: initialData?.date || new Date().toISOString().split("T")[0],
    imageUrl: initialData?.imageUrl || "",
    blogPost: initialData?.blogPost || "",
    links: initialData?.links || [],
    slug: initialData?.slug || "",
    status: initialData?.status || "draft",
    publishAt: initialData?.publishAt || null,
  });
  const [editorMode, setEditorMode] = useState<EditorMode>("write");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const slugManuallyEdited = useRef(Boolean(initialData?.slug));

  useFormDirty(formData);

  const setField = <K extends keyof Blog>(key: K, value: Blog[K]) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  const setTitle = (title: string) =>
    setFormData((prev) => ({
      ...prev,
      title,
      slug: slugManuallyEdited.current ? prev.slug : createUrlSlug(title),
    }));

  const setSlug = (slug: string) => {
    slugManuallyEdited.current = slug.length > 0;
    setFormData((prev) => ({
      ...prev,
      slug: slug || createUrlSlug(prev.title || ""),
    }));
  };

  const effectiveSlug = resolveBlogSlug(formData.title || "", formData.slug);

  const cover = useImageUpload({
    folder: effectiveSlug ? blogFolder(effectiveSlug) : undefined,
    onUploaded: (url) => setField("imageUrl", url),
  });

  const { pendingImages, insertImageToMarkdown } = useBlogFormMarkdownImages(
    (content) => setField("blogPost", content),
    textareaRef,
  );

  const actions = useBlogFormActions({
    formData,
    pendingImages,
    initialData,
    onSubmit,
  });

  useEffect(() => {
    if (!effectiveSlug) return;
    trpcClient.blogs.deletePreview
      .mutate({ slug: toPreviewSlug(effectiveSlug) })
      .catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    formData,
    setField,
    setTitle,
    setSlug,
    editorMode,
    setEditorMode,
    textareaRef,
    uploading: cover.uploading,
    onCoverFileChange: cover.onFileChange,
    canUploadImages: Boolean(effectiveSlug),
    insertImageToMarkdown,
    ...actions,
  };
}
