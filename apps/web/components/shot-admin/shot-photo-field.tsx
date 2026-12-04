"use client";

import { ImageIcon } from "lucide-react";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { formStyles } from "@/components/admin/shared/formStyles";
import { cn } from "@/lib/utils";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  isAllowedImageMimeType,
  MAX_IMAGE_BYTES,
} from "@/config/limits";

export function ShotPhotoField({
  id,
  imageUrl,
  label,
  hint,
  error,
  disabled,
  onFile,
  onError,
}: {
  id: string;
  imageUrl: string;
  label: string;
  hint: string;
  error?: string;
  disabled: boolean;
  onFile: (file: File | null) => void;
  onError: (message: string | null) => void;
}) {
  const [previewUrl, setPreviewUrl] = useState(imageUrl);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const dragDepthRef = useRef(0);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId]
    .filter(Boolean)
    .join(" ");

  function openPicker() {
    if (disabled) return;
    fileInputRef.current?.click();
  }

  function showObjectUrl(file: File) {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setPreviewUrl(url);
  }

  function restorePreview() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setPreviewUrl(imageUrl);
  }

  function onFileChange(fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file) return;
    onError(null);
    if (!isAllowedImageMimeType(file.type) || file.size > MAX_IMAGE_BYTES) {
      onError(SHOT_COPY.form.photoInvalid);
      onFile(null);
      restorePreview();
      return;
    }
    showObjectUrl(file);
    onFile(file);
  }

  function resetDrag() {
    dragDepthRef.current = 0;
    setIsDragging(false);
  }

  function onDragEnter(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    if (disabled) return;
    dragDepthRef.current += 1;
    setIsDragging(true);
  }

  function onDragOver(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.dataTransfer.dropEffect = disabled ? "none" : "copy";
  }

  function onDragLeave(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    dragDepthRef.current -= 1;
    if (dragDepthRef.current <= 0) resetDrag();
  }

  function onDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    resetDrag();
    if (disabled) return;
    onFileChange(event.dataTransfer.files);
  }

  return (
    <div className="flex min-h-64 flex-col gap-2 md:min-h-0">
      <label htmlFor={id} className={cn(formStyles.label, "mb-0 shrink-0")}>
        {label}
      </label>
      <button
        type="button"
        id={id}
        disabled={disabled}
        aria-describedby={describedBy || undefined}
        aria-label={
          previewUrl
            ? SHOT_COPY.form.photoDropReplace
            : SHOT_COPY.form.photoDrop
        }
        onClick={openPicker}
        onDragEnter={onDragEnter}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={cn(
          "flex min-h-64 w-full flex-1 items-center justify-center overflow-hidden rounded-md border border-dashed border-input bg-transparent transition-colors duration-150 ease-out md:h-[28rem] md:min-h-0 md:flex-none",
          "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
          "disabled:pointer-events-none disabled:opacity-50",
          error && "border-destructive ring-3 ring-destructive/20",
          isDragging && "border-solid border-ring bg-muted",
          previewUrl && !isDragging && "border-solid",
        )}
      >
        {previewUrl && !isDragging ? (
          // blob: and the R2 public host are loaded here before next/image allow-list applies.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt=""
            className="max-h-full max-w-full object-contain"
          />
        ) : (
          <span className="flex flex-col items-center gap-2 px-4 text-sm text-muted-foreground">
            <ImageIcon aria-hidden className="size-6" />
            {previewUrl
              ? SHOT_COPY.form.photoDropReplace
              : SHOT_COPY.form.photoDrop}
          </span>
        )}
      </button>
      <p id={hintId} className="shrink-0 text-sm text-muted-foreground">
        {hint}
      </p>
      {error && (
        <p id={errorId} className="shrink-0 text-sm font-medium">
          {error}
        </p>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept={ALLOWED_IMAGE_MIME_TYPES.join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-invalid={Boolean(error)}
        disabled={disabled}
        onChange={(event) => {
          onFileChange(event.target.files);
          event.target.value = "";
        }}
      />
    </div>
  );
}
