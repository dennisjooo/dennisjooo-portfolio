"use client";

import { useState, type ChangeEvent } from "react";
import { uploadFile } from "@/lib/storage/uploadFile";
import { siteToast } from "@/lib/ui/siteToast";

export function useImageUpload({
  folder,
  onUploaded,
}: {
  folder?: string;
  onUploaded: (url: string) => void | Promise<void>;
}) {
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File) => {
    setUploading(true);
    try {
      let url: string;
      try {
        url = await uploadFile(file, { folder });
      } catch (error) {
        siteToast.error(
          error instanceof Error ? error.message : "Upload failed",
        );
        return;
      }
      await onUploaded(url);
    } finally {
      setUploading(false);
    }
  };

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Cleared so that picking the same file again still fires.
    event.target.value = "";
    if (file) void upload(file);
  };

  return { uploading, onFileChange };
}
