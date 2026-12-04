"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { PhotoPreviewProvider } from "@/components/shared/photo/PhotoPreviewProvider";

const ArticleContent = dynamic(
  () => import("@/components/blogs/article/ArticleContent"),
  { ssr: false },
);

interface MarkdownPreviewProps {
  content: string;
}

const DEBOUNCE_MS = 300;

export function MarkdownPreview({ content }: MarkdownPreviewProps) {
  const [debouncedContent, setDebouncedContent] = useState(content);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedContent(content), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [content]);

  if (!debouncedContent) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        Start writing to see the preview...
      </div>
    );
  }

  return (
    <PhotoPreviewProvider>
      <ArticleContent content={debouncedContent} />
    </PhotoPreviewProvider>
  );
}
