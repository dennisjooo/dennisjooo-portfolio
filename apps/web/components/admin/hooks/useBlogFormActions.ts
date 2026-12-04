"use client";

import { useCallback } from "react";
import type { Blog } from "@/lib/db/schema";
import { siteToast } from "@/lib/ui/siteToast";
import {
  type PendingImage,
  processBlogContent,
  deleteOrphanedImages,
} from "@/lib/admin/blogContentProcessing";
import { useTRPCClient } from "@/lib/trpc/client";

interface UseBlogFormActionsOptions {
  formData: Partial<Blog>;
  pendingImages: PendingImage[];
  initialData?: Blog;
  onSubmit: (data: Partial<Blog>) => Promise<void>;
  setLoading: (loading: boolean) => void;
  setPreviewing: (previewing: boolean) => void;
}

export function useBlogFormActions({
  formData,
  pendingImages,
  initialData,
  onSubmit,
  setLoading,
  setPreviewing,
}: UseBlogFormActionsOptions) {
  const trpcClient = useTRPCClient();
  const handlePreview = useCallback(async () => {
    if (!formData.title) {
      siteToast.error("Add a title before previewing");
      return;
    }

    setPreviewing(true);
    try {
      const previewContent = await processBlogContent(
        formData.blogPost || "",
        pendingImages,
        { title: formData.title, slug: formData.slug ?? undefined },
      );
      const preview = await trpcClient.blogs.createPreview.mutate({
        title: formData.title,
        description: formData.description,
        imageUrl: formData.imageUrl,
        blogPost: previewContent,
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
  }, [formData, pendingImages, setPreviewing, trpcClient]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);

      try {
        const finalContent = await processBlogContent(
          formData.blogPost || "",
          pendingImages,
          { title: formData.title, slug: formData.slug ?? undefined },
        );

        if (initialData) {
          await deleteOrphanedImages(
            initialData.blogPost || "",
            initialData.imageUrl,
            finalContent,
            formData.imageUrl,
          );
        }

        const submitData = { ...formData, blogPost: finalContent };
        if (submitData.status !== "scheduled") {
          submitData.publishAt = null;
        }
        await onSubmit(submitData);
      } catch (error) {
        console.error(error);
        siteToast.error("Failed to save blog post");
      } finally {
        setLoading(false);
      }
    },
    [formData, pendingImages, initialData, onSubmit, setLoading],
  );

  return { handlePreview, handleSubmit };
}
