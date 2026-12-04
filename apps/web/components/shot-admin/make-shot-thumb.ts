import {
  IMAGE_ENCODE_QUALITY,
  IMAGE_LONGEST_SIDE,
  IMAGE_MIN_ENCODE_QUALITY,
  IMAGE_TARGET_BYTES,
  THUMB_ENCODE_QUALITY,
  THUMB_LONGEST_SIDE,
} from "@/config/limits";

export function thumbSize(
  width: number,
  height: number,
  longestSide: number,
): { width: number; height: number } {
  const scale = Math.min(1, longestSide / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export async function encodeTowardTarget(
  encode: (quality: number) => Promise<Blob | null>,
  options: {
    targetBytes: number;
    quality: number;
    minQuality: number;
  },
): Promise<Blob | null> {
  const first = await encode(options.quality);
  if (!first || first.size === 0) return null;
  if (first.size <= options.targetBytes) return first;

  let low = options.minQuality;
  let high = options.quality;
  let best = first;
  for (let step = 0; step < 6; step += 1) {
    const mid = (low + high) / 2;
    const candidate = await encode(mid);
    if (!candidate || candidate.size === 0) {
      high = mid;
      continue;
    }
    if (candidate.size <= options.targetBytes) {
      best = candidate;
      low = mid;
      continue;
    }
    if (candidate.size < best.size) best = candidate;
    high = mid;
  }
  return best;
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, type, quality);
  });
}

async function encodeCanvas(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob | null> {
  const webp = await canvasToBlob(canvas, "image/webp", quality);
  if (webp && webp.size > 0) return webp;
  return canvasToBlob(canvas, "image/jpeg", quality);
}

async function drawSized(
  bitmap: ImageBitmap,
  size: { width: number; height: number },
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not draw a photo.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, size.width, size.height);
  return canvas;
}

export async function makeShotThumb(
  file: File,
  longestSide: number = THUMB_LONGEST_SIDE,
): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = await drawSized(
      bitmap,
      thumbSize(bitmap.width, bitmap.height, longestSide),
    );
    const blob = await encodeCanvas(canvas, THUMB_ENCODE_QUALITY);
    if (!blob || blob.size === 0) {
      throw new Error("Could not encode a thumbnail.");
    }
    return blob;
  } finally {
    bitmap.close();
  }
}

export async function encodeShotPhoto(file: File): Promise<{
  image: Blob;
  thumb: Blob;
  thumbSize: { width: number; height: number };
}> {
  const bitmap = await createImageBitmap(file);
  try {
    const displaySize = thumbSize(
      bitmap.width,
      bitmap.height,
      IMAGE_LONGEST_SIDE,
    );
    const alreadyFits =
      displaySize.width === bitmap.width &&
      displaySize.height === bitmap.height &&
      file.size <= IMAGE_TARGET_BYTES;
    const image = alreadyFits ? file : await encodeDisplay(bitmap, displaySize);
    const size = thumbSize(bitmap.width, bitmap.height, THUMB_LONGEST_SIDE);
    const thumbCanvas = await drawSized(bitmap, size);
    const thumb = await encodeCanvas(thumbCanvas, THUMB_ENCODE_QUALITY);
    if (!thumb || thumb.size === 0) {
      throw new Error("Could not encode a thumbnail.");
    }
    return { image, thumb, thumbSize: size };
  } finally {
    bitmap.close();
  }
}

async function encodeDisplay(
  bitmap: ImageBitmap,
  size: { width: number; height: number },
): Promise<Blob> {
  const canvas = await drawSized(bitmap, size);
  const blob = await encodeTowardTarget(
    (quality) => encodeCanvas(canvas, quality),
    {
      targetBytes: IMAGE_TARGET_BYTES,
      quality: IMAGE_ENCODE_QUALITY,
      minQuality: IMAGE_MIN_ENCODE_QUALITY,
    },
  );
  if (!blob || blob.size === 0) {
    throw new Error("Could not encode a photo.");
  }
  return blob;
}
