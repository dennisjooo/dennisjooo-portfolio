/**
 * Copy certification files from public Google Drive links into R2
 * and point each row's `link` at the public object URL.
 *
 * Folders with more than one file are stored as `certificates.zip`
 * plus the individual PDFs under `certifications/{id}/`.
 *
 * Usage:
 *   npx tsx scripts/migrate-certifications-to-blob.ts
 *   npx tsx scripts/migrate-certifications-to-blob.ts --dry-run
 *
 * Required environment variables (in .env.local):
 *   - DATABASE_URL
 *   - R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_ORIGIN
 */

import { crc32 } from "node:zlib";
import { neon } from "@neondatabase/serverless";
import { put } from "../lib/storage/r2";
import * as dotenv from "dotenv";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";
import { certifications } from "../lib/db/schema";
import { isPublicObjectUrl } from "../lib/utils/blobUrls";
import { certificationsBlobPrefix } from "../lib/utils/blobPaths";

dotenv.config({ path: ".env.local" });

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is required");
}
if (
  !process.env.R2_ACCOUNT_ID ||
  !process.env.R2_ACCESS_KEY_ID ||
  !process.env.R2_SECRET_ACCESS_KEY ||
  !process.env.R2_BUCKET ||
  !process.env.R2_PUBLIC_ORIGIN
) {
  throw new Error("R2 environment variables are required");
}

const dryRun = process.argv.includes("--dry-run");
const DRIVE_UA = "Mozilla/5.0 (compatible; portfolio-cert-migrate/1.0)";

const sql = neon(DATABASE_URL);
const db = drizzle(sql);

type DriveTarget = { kind: "folder" | "file"; id: string };
type DriveFile = { id: string; name: string };

function parseDriveLink(link: string): DriveTarget | null {
  const folder = link.match(/\/folders\/([A-Za-z0-9_-]+)/);
  if (folder?.[1]) return { kind: "folder", id: folder[1] };
  const file = link.match(/\/file\/d\/([A-Za-z0-9_-]+)/);
  if (file?.[1]) return { kind: "file", id: file[1] };
  const queryId = link.match(/[?&]id=([A-Za-z0-9_-]+)/);
  if (queryId?.[1]) return { kind: "file", id: queryId[1] };
  return null;
}

function decodeDriveString(value: string): string {
  return value.replace(/\\x([0-9A-Fa-f]{2})/g, (_, hex: string) =>
    String.fromCharCode(parseInt(hex, 16)),
  );
}

function parseFolderFiles(html: string, folderId: string): DriveFile[] {
  const pattern = new RegExp(
    String.raw`\\x22([A-Za-z0-9_-]{20,})\\x22,\\x5b\\x22${folderId}\\x22\\x5d,\\x22(.*?)\\x22`,
    "g",
  );
  const seen = new Set<string>();
  const files: DriveFile[] = [];

  for (const match of html.matchAll(pattern)) {
    const id = match[1];
    const name = decodeDriveString(match[2] ?? "").trim();
    if (!id || !name || seen.has(id) || id === folderId) continue;
    seen.add(id);
    files.push({ id, name });
  }

  return files;
}

function filenameFromDisposition(header: string | null): string | null {
  if (!header) return null;
  const utf = header.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf?.[1]) return decodeURIComponent(utf[1]);
  const quoted = header.match(/filename="([^"]+)"/i);
  if (quoted?.[1]) return quoted[1];
  const plain = header.match(/filename=([^;]+)/i);
  return plain?.[1]?.trim() ?? null;
}

function safeBlobFilename(name: string, fallback: string): string {
  const trimmed = name.replace(/[^\w.\- ()]+/g, "").trim();
  const base = trimmed || fallback;
  return base.slice(0, 160);
}

function createStoredZip(files: { name: string; data: Buffer }[]): Buffer {
  const locals: Buffer[] = [];
  const centrals: Buffer[] = [];
  let offset = 0;

  for (const file of files) {
    const name = Buffer.from(file.name, "utf8");
    const data = file.data;
    const crc = crc32(data) >>> 0;

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    const localFull = Buffer.concat([local, name, data]);
    locals.push(localFull);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt32LE(offset, 42);
    centrals.push(Buffer.concat([central, name]));

    offset += localFull.length;
  }

  const centralDir = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralDir.length, 12);
  end.writeUInt32LE(offset, 16);

  return Buffer.concat([...locals, centralDir, end]);
}

async function fetchDriveHtml(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: { "User-Agent": DRIVE_UA },
    redirect: "follow",
  });
  if (!response.ok) {
    throw new Error(`Drive page ${response.status} for ${url}`);
  }
  return response.text();
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function downloadDriveFile(
  fileId: string,
): Promise<{ data: Buffer; filename: string }> {
  const url = `https://drive.google.com/uc?export=download&id=${fileId}&confirm=t`;
  let lastError: unknown;

  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { "User-Agent": DRIVE_UA },
        redirect: "follow",
        signal: AbortSignal.timeout(60_000),
      });
      if (!response.ok) {
        throw new Error(`Download failed (${response.status}) for ${fileId}`);
      }

      const contentType = response.headers.get("content-type") ?? "";
      if (contentType.includes("text/html")) {
        throw new Error(`Drive returned HTML instead of a file for ${fileId}`);
      }

      const data = Buffer.from(await response.arrayBuffer());
      if (data.length < 8) {
        throw new Error(`Empty download for ${fileId}`);
      }

      const filename =
        filenameFromDisposition(response.headers.get("content-disposition")) ??
        `${fileId}.bin`;

      return { data, filename };
    } catch (error) {
      lastError = error;
      console.warn(
        `  retry ${attempt}/4 for ${fileId}:`,
        error instanceof Error ? error.message : error,
      );
      await sleep(1500 * attempt);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`Download failed for ${fileId}`);
}

async function uploadBlob(
  pathname: string,
  data: Buffer,
  contentType: string,
): Promise<string> {
  const blob = await put(pathname, data, { contentType });
  return blob.url;
}

function contentTypeForName(name: string): string {
  const lower = name.toLowerCase();
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".zip")) return "application/zip";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  return "application/octet-stream";
}

async function migrateOne(id: string, title: string, link: string) {
  if (isPublicObjectUrl(link)) {
    console.log(`Skip "${title}" — already on Blob`);
    return { skipped: true };
  }

  const target = parseDriveLink(link);
  if (!target) {
    throw new Error(`Not a Google Drive URL: ${link}`);
  }

  const files: DriveFile[] =
    target.kind === "file"
      ? [{ id: target.id, name: title }]
      : parseFolderFiles(
          await fetchDriveHtml(
            `https://drive.google.com/drive/folders/${target.id}`,
          ),
          target.id,
        );

  if (files.length === 0) {
    throw new Error(`No files found for "${title}"`);
  }

  console.log(`"${title}": ${files.length} file(s)`);
  for (const file of files) {
    console.log(`  - ${file.name} (${file.id})`);
  }

  if (dryRun) {
    return { skipped: false, files: files.length };
  }

  const prefix = certificationsBlobPrefix(id);
  const uploaded: { name: string; data: Buffer; url: string }[] = [];

  for (const file of files) {
    const downloaded = await downloadDriveFile(file.id);
    const filename = safeBlobFilename(
      downloaded.filename || file.name,
      `${file.id}.pdf`,
    );
    const pathname = `${prefix}${filename}`;
    const url = await uploadBlob(
      pathname,
      downloaded.data,
      contentTypeForName(filename),
    );
    uploaded.push({ name: filename, data: downloaded.data, url });
    console.log(`  uploaded ${filename}`);
    await sleep(250);
  }

  let publicUrl = uploaded[0].url;
  if (uploaded.length > 1) {
    const zip = createStoredZip(
      uploaded.map((file) => ({ name: file.name, data: file.data })),
    );
    publicUrl = await uploadBlob(
      `${prefix}certificates.zip`,
      zip,
      "application/zip",
    );
    console.log(`  packed certificates.zip (${uploaded.length} files)`);
  }

  await db
    .update(certifications)
    .set({ link: publicUrl, updatedAt: new Date() })
    .where(eq(certifications.id, id));

  console.log(`  link -> ${publicUrl}\n`);
  return { skipped: false, files: files.length };
}

async function main() {
  if (dryRun) {
    console.log("=== DRY RUN (no uploads or DB writes) ===\n");
  }

  const rows = await db.select().from(certifications);
  console.log(`Found ${rows.length} certifications\n`);

  let migrated = 0;
  let skipped = 0;
  let failed = 0;

  for (const row of rows) {
    try {
      const result = await migrateOne(row.id, row.title, row.link);
      if (result.skipped) skipped += 1;
      else migrated += 1;
    } catch (error) {
      failed += 1;
      console.error(`FAIL "${row.title}":`, error);
    }
  }

  console.log("---");
  console.log(
    `Done${dryRun ? " (dry run)" : ""}. migrated=${migrated} skipped=${skipped} failed=${failed}`,
  );
  if (failed > 0) process.exit(1);
}

main().catch((error) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
