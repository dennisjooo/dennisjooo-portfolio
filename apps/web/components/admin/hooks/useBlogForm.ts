"use client";

import { useState, useRef, useEffect } from "react";
import type { Blog } from "@/lib/db/schema";
import { blogFolder } from "@/lib/storage/paths";
import { createUrlSlug, resolveBlogSlug } from "@/lib/utils/urlHelpers";
import { toPreviewSlug } from "@/lib/utils/blogPreview";
import { siteToast } from "@/lib/ui/siteToast";
import type { EditorMode } from "@/components/admin/editors/MarkdownEditor";
import { processBlogContent } from "@/components/admin/editors/blogImages";
import { useTRPCClient } from "@/lib/trpc/client";
import { useAdminEntityForm } from "./useAdminEntityForm";
import { useBlogFormMarkdownImages } from "./useBlogFormMarkdownImages";
import { useImageUpload } from "./useImageUpload";

interface UseBlogFormOptions {
  initialData?: Blog;
  onSubmit: (data: Partial<Blog>) => Promise<void>;
}

export type BlogFormData = Pick<
  Blog,
  | "title"
  | "description"
  | "type"
  | "date"
  | "imageUrl"
  | "blogPost"
  | "links"
  | "slug"
  | "oldSlugs"
  | "status"
  | "publishAt"
>;

export function useBlogForm({ initialData, onSubmit }: UseBlogFormOptions) {
  const trpcClient = useTRPCClient();
  const [editorMode, setEditorMode] = useState<EditorMode>("write");
  const [previewing, setPreviewing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const slugManuallyEdited = useRef(Boolean(initialData?.slug));

  const { formData, setFormData, setField, submitting, handleSubmit } =
    useAdminEntityForm<BlogFormData>({
      defaults: {
        title: "",
        description: "",
        type: "blog",
        date: new Date().toISOString().split("T")[0],
        imageUrl: "",
        blogPost: "",
        links: [],
        slug: "",
        oldSlugs: [],
        status: "draft",
        publishAt: null,
      },
      initialData,
      onSubmit,
      toData: async (data) => {
        try {
          return { ...data, blogPost: await uploadContent(data) };
        } catch (error) {
          siteToast.error("Failed to upload images");
          throw error;
        }
      },
    });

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
      slug: slug || createUrlSlug(prev.title),
    }));
  };

  const effectiveSlug = resolveBlogSlug(formData.title, formData.slug);

  const cover = useImageUpload({
    folder: effectiveSlug ? blogFolder(effectiveSlug) : undefined,
    onUploaded: (url) => setField("imageUrl", url),
  });

  const { pendingImages, insertImageToMarkdown } = useBlogFormMarkdownImages(
    (content) => setField("blogPost", content),
    textareaRef,
  );

  function uploadContent(data: BlogFormData): Promise<string> {
    return processBlogContent(data.blogPost, pendingImages, {
      title: data.title,
      slug: data.slug ?? undefined,
    });
  }

  async function handlePreview() {
    if (!formData.title) {
      siteToast.error("Add a title before previewing");
      return;
    }

    setPreviewing(true);
    try {
      const preview = await trpcClient.blogs.createPreview.mutate({
        title: formData.title,
        description: formData.description,
        imageUrl: formData.imageUrl,
        blogPost: await uploadContent(formData),
        date: formData.date,
        type: formData.type,
        links: formData.links,
        slug: formData.slug ?? undefined,
      });
      window.open(`/blogs/${preview.slug}?preview=true`, "_blank");
    } catch (error) {
      console.error(error);
      siteToast.error("Failed to create preview");
    } finally {
      setPreviewing(false);
    }
  }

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
    loading: submitting,
    previewing,
    handlePreview,
    handleSubmit,
  };
}
