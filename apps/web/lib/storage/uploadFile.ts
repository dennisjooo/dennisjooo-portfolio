export async function uploadFile(
  file: File,
  { folder, filename }: { folder?: string; filename?: string } = {},
): Promise<string> {
  const params = new URLSearchParams({ filename: filename ?? file.name });
  if (folder) params.set("folder", folder);

  const response = await fetch(`/api/upload?${params}`, {
    method: "POST",
    body: file,
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || "Upload failed");
  }
  return (await response.json()).url;
}
