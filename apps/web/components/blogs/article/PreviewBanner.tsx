"use client";

import { useEffect, useCallback } from "react";
import { EyeIcon } from "@heroicons/react/24/outline";
import superjson from "superjson";
import { BLOG_STATUS_LABELS } from "@/lib/constants/blogStatus";
import { isPreviewSlug } from "@/lib/utils/blogPreview";
import { isBlogStatus } from "@/lib/types/blog";

interface PreviewBannerProps {
  status: string;
  slug: string;
}

export function PreviewBanner({ status, slug }: PreviewBannerProps) {
  const isTemporaryPreview = isPreviewSlug(slug);

  const deletePreview = useCallback(() => {
    if (!isTemporaryPreview) return;
    void fetch("/api/trpc/blogs.deletePreview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(superjson.serialize({ slug })),
      keepalive: true,
    });
  }, [isTemporaryPreview, slug]);

  useEffect(() => {
    if (!isTemporaryPreview) return;

    window.addEventListener("beforeunload", deletePreview);
    return () => {
      window.removeEventListener("beforeunload", deletePreview);
      deletePreview();
    };
  }, [isTemporaryPreview, deletePreview]);

  return (
    <div className="fixed top-0 right-0 left-0 z-50 flex items-center justify-center gap-2 bg-foreground px-4 py-2 text-sm font-medium text-background">
      <EyeIcon className="h-4 w-4" />
      <span>
        Preview mode: this post is currently{" "}
        <strong>
          {isBlogStatus(status) ? BLOG_STATUS_LABELS[status] : status}
        </strong>{" "}
        and not visible to the public.
      </span>
    </div>
  );
}
