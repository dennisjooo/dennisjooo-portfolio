export type BlobUploadKind = "image" | "pdf" | "zip";

export function detectBlobUploadKind(
  buffer: Buffer,
  filename: string,
  contentType: string | null,
): BlobUploadKind {
  const lower = filename.toLowerCase();
  const type = (contentType ?? "").toLowerCase();
  const head = buffer.subarray(0, 5).toString("latin1");

  if (
    head.startsWith("%PDF-") ||
    lower.endsWith(".pdf") ||
    type.includes("pdf")
  ) {
    return "pdf";
  }

  if (
    (buffer[0] === 0x50 && buffer[1] === 0x4b) ||
    lower.endsWith(".zip") ||
    type.includes("zip")
  ) {
    return "zip";
  }

  return "image";
}

export function blobUploadExtension(kind: BlobUploadKind): string {
  if (kind === "pdf") return ".pdf";
  if (kind === "zip") return ".zip";
  return ".webp";
}

export function blobUploadContentType(kind: BlobUploadKind): string {
  if (kind === "pdf") return "application/pdf";
  if (kind === "zip") return "application/zip";
  return "image/webp";
}
