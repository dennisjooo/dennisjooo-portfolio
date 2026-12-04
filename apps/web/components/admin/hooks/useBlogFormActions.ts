"use client";

import { useCallback, useState } from "react";
import type { Blog } from "@/lib/db/schema";
import { siteToast } from "@/lib/ui/siteToast";
import {
  type PendingImage,
  processBlogContent,
  deleteOrphanedImages,
} from "@/components/admin/editors/blogImages";
import { useTRPCClient } from "@/lib/trpc/client";

interface UseBlogFormActionsOptions {
  formData: Partial<Blog>;
  pendingImages: PendingImage[];
  initialData?: Blog;
  onSubmit: (data: Partial<Blog>) => Promise<void>;
}

export function useBlogFormActions({
  formData,
  pendingImages,
  initialData,
  onSubmit,
}: UseBlogFormActionsOptions) {
  const [loading, setLoading] = useState(false);
  const [previewing, setPreviewing] = useState(false);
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
  }, [formData, pendingImages, trpcClient]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);

      try {
        let finalContent: string;
        try {
          finalContent = await processBlogContent(
            formData.blogPost || "",
            pendingImages,
            { title: formData.title, slug: formData.slug ?? undefined },
          );
        } catch (error) {
          console.error(error);
          siteToast.error("Failed to upload images");
          return;
        }

        const submitData = { ...formData, blogPost: finalContent };
        if (submitData.status !== "scheduled") {
          submitData.publishAt = null;
        }
        try {
          await onSubmit(submitData);
        } catch (error) {
          // The page already told the user.
          console.error(error);
          return;
        }

        if (initialData) {
          await deleteOrphanedImages(
            initialData.blogPost || "",
            initialData.imageUrl,
            finalContent,
            formData.imageUrl,
          ).catch((error) => console.error("Image cleanup failed:", error));
        }
      } finally {
        setLoading(false);
      }
    },
    [formData, pendingImages, initialData, onSubmit],
  );

  return { loading, previewing, handlePreview, handleSubmit };
}
