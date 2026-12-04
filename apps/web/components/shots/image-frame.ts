// Pasted stock URLs carry the file ratio as w and h query params. Those two
// numbers are the only box we can reserve before the file arrives. Missing or
// unusable values stay null so the image keeps its natural layout instead of
// a made-up square.
export function imageFrameFromUrl(
  src: string,
): { width: number; height: number } | null {
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return null;
  }
  const width = positiveInt(url.searchParams.get("w"));
  const height = positiveInt(url.searchParams.get("h"));
  if (width === null || height === null) return null;
  return { width, height };
}

function positiveInt(value: string | null): number | null {
  if (value === null || value.length === 0 || value.startsWith("0"))
    return null;
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code < 48 || code > 57) return null;
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed)) return null;
  return parsed;
}
