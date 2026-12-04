"use client";

import { useState, useEffect, useRef, type RefObject } from "react";
import type { PendingImage } from "@/components/admin/editors/blogImages";
import { replaceAndSelect } from "@/components/admin/editors/markdownFormatting";

export function useBlogFormMarkdownImages(
  setBlogPost: (content: string) => void,
  textareaRef: RefObject<HTMLTextAreaElement | null>,
) {
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);
  const previewUrls = useRef<string[]>([]);

  useEffect(() => {
    const urls = previewUrls.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const insertImageToMarkdown = (file: File) => {
    const id = Math.random().toString(36).substring(7);
    const previewUrl = URL.createObjectURL(file);
    previewUrls.current.push(previewUrl);
    setPendingImages((prev) => [...prev, { id, file, previewUrl }]);

    const textarea = textareaRef.current;
    if (!textarea) return;
    const markdown = `![Image](${previewUrl})`;
    const { selectionStart, selectionEnd, value } = textarea;
    replaceAndSelect(
      textarea,
      value.slice(0, selectionStart) + markdown + value.slice(selectionEnd),
      selectionStart + markdown.length,
      selectionStart + markdown.length,
      setBlogPost,
    );
  };

  return { pendingImages, insertImageToMarkdown };
}
