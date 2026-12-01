import { put, del } from "@vercel/blob";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { requireAuth, isAuthError, errorResponse } from "@/lib/api/apiHelpers";
import { PROFILE_IMAGE_FILENAME } from "@/lib/constants/site";
import {
  blobUploadContentType,
  blobUploadExtension,
  detectBlobUploadKind,
} from "@/lib/utils/blobFileKind";

export async function POST(request: Request) {
  const authResult = await requireAuth();
  if (isAuthError(authResult)) return authResult;

  const { searchParams } = new URL(request.url);
  const originalFilename =
    searchParams.get("filename") || `profile-${Date.now()}.webp`;
  const folder = searchParams.get("folder");
  const contentHashParam = searchParams.get("contentHash");
  const normalizedHash = contentHashParam
    ? contentHashParam
        .toLowerCase()
        .replace(/[^a-f0-9]/g, "")
        .slice(0, 32)
    : null;

  if (!request.body) {
    return errorResponse("No body", 400);
  }

  try {
    const arrayBuffer = await request.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const kind = detectBlobUploadKind(
      buffer,
      originalFilename,
      request.headers.get("content-type"),
    );

    const body =
      kind === "image"
        ? await sharp(buffer).webp({ quality: 80 }).toBuffer()
        : buffer;
    const extension = blobUploadExtension(kind);

    let storedFilename;
    if (originalFilename === PROFILE_IMAGE_FILENAME) {
      storedFilename = PROFILE_IMAGE_FILENAME;
    } else if (normalizedHash) {
      const baseName = originalFilename.replace(/\.[^.]+$/, "");
      storedFilename = `${baseName}-${normalizedHash}${extension}`;
    } else {
      const baseName = originalFilename.replace(/\.[^.]+$/, "");
      const uniqueId = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
      storedFilename = `${baseName}-${uniqueId}${extension}`;
    }

    const pathname = folder ? `${folder}/${storedFilename}` : storedFilename;

    const blob = await put(pathname, body, {
      access: "public",
      contentType: blobUploadContentType(kind),
      addRandomSuffix:
        storedFilename !== PROFILE_IMAGE_FILENAME && !normalizedHash,
    });

    return NextResponse.json(blob);
  } catch (error) {
    console.error("Upload error:", error);
    return errorResponse("Upload failed", 500);
  }
}

export async function DELETE(request: Request) {
  const authResult = await requireAuth();
  if (isAuthError(authResult)) return authResult;

  try {
    const { urls } = await request.json();
    if (!urls || !Array.isArray(urls)) {
      return errorResponse("Invalid body", 400);
    }

    const validUrlPattern =
      /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/.+$/;
    const invalidUrls = urls.filter(
      (url: string) => typeof url !== "string" || !validUrlPattern.test(url),
    );
    if (invalidUrls.length > 0) {
      return errorResponse("Invalid blob URLs provided", 400);
    }

    await del(urls);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete error:", error);
    return errorResponse("Delete failed", 500);
  }
}
