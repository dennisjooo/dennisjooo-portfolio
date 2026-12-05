import { createHash } from "node:crypto";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { put } from "@/lib/storage/r2";

function errorResponse(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}

function detectKind(buffer: Buffer, filename: string, contentType: string) {
  const name = filename.toLowerCase();
  const type = contentType.toLowerCase();
  if (
    buffer.subarray(0, 5).toString("latin1") === "%PDF-" ||
    name.endsWith(".pdf") ||
    type.includes("pdf")
  ) {
    return { extension: ".pdf", contentType: "application/pdf" };
  }
  if (
    (buffer[0] === 0x50 && buffer[1] === 0x4b) ||
    name.endsWith(".zip") ||
    type.includes("zip")
  ) {
    return { extension: ".zip", contentType: "application/zip" };
  }
  return { extension: ".webp", contentType: "image/webp" };
}

export async function POST(request: Request) {
  if (!(await auth()).userId) return errorResponse("Unauthorized", 401);

  const { searchParams } = new URL(request.url);
  const filename = searchParams.get("filename");
  const folder = searchParams.get("folder");
  if (!filename) return errorResponse("Missing filename", 400);
  if (!request.body) return errorResponse("No body", 400);

  try {
    const buffer = Buffer.from(await request.arrayBuffer());
    const kind = detectKind(
      buffer,
      filename,
      request.headers.get("content-type") ?? "",
    );
    const body =
      kind.extension === ".webp"
        ? await sharp(buffer).webp({ quality: 80 }).toBuffer()
        : buffer;

    // Objects are cached as immutable, so the name must change with the content.
    const hash = createHash("sha256").update(buffer).digest("hex").slice(0, 32);
    const stored = `${filename.replace(/\.[^.]+$/, "")}-${hash}${kind.extension}`;

    return NextResponse.json(
      await put(folder ? `${folder}/${stored}` : stored, body, {
        contentType: kind.contentType,
      }),
    );
  } catch (error) {
    console.error("Upload error:", error);
    return errorResponse("Upload failed", 500);
  }
}
