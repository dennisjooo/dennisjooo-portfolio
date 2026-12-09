// The w and h query params on a stored thumbnail URL (or a pasted stock URL) are
// the only box we can reserve before the file arrives. Missing or unusable
// values stay null so the image keeps its natural layout instead of a made-up square.
export type Frame = { width: number; height: number };

// Assumed until the real size is known, so the skeleton and photo box agree.
export const FALLBACK_FRAME: Frame = { width: 3, height: 2 };

export function withImageFrame(src: string, { width, height }: Frame): string {
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("h", String(height));
  return url.toString();
}

export function imageFrameFromUrl(src: string): Frame | null {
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
  if (!value || !/^[1-9]\d*$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}
