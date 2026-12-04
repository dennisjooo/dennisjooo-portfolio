/**
 * Copy objects currently stored on Vercel Blob into Cloudflare R2 and
 * rewrite database URLs.
 *
 * Usage:
 *   npx tsx scripts/migrate-blob-to-r2.ts
 *   npx tsx scripts/migrate-blob-to-r2.ts --dry-run
 *
 * Required environment variables (in .env.local):
 *   - DATABASE_URL
 *   - R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_ORIGIN
 */

import { neon } from "@neondatabase/serverless";
import * as dotenv from "dotenv";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";
import {
  blogs,
  certifications,
  siteConfig,
  workExperiences,
} from "../lib/db/schema";
import { objectKeyFromUrl, put } from "../lib/storage/r2";
import { extractBlobUrls, isPublicObjectUrl } from "../lib/utils/blobUrls";

dotenv.config({ path: ".env.local" });

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is required");
}

const dryRun = process.argv.includes("--dry-run");
const sql = neon(DATABASE_URL);
const db = drizzle(sql);

const uploaded = new Map<string, string>();

function isVercelBlobUrl(url: string): boolean {
  return url.includes("vercel-storage.com");
}

async function migrateUrl(oldUrl: string): Promise<string> {
  const cached = uploaded.get(oldUrl);
  if (cached) return cached;

  const key = objectKeyFromUrl(oldUrl);
  if (!key) {
    throw new Error(`Could not derive object key from ${oldUrl}`);
  }

  if (dryRun) {
    uploaded.set(oldUrl, `(r2)/${key}`);
    return `(r2)/${key}`;
  }

  const upstream = await fetch(oldUrl);
  if (!upstream.ok) {
    throw new Error(`GET ${oldUrl} failed (${upstream.status})`);
  }
  const contentType =
    upstream.headers.get("content-type") ?? "application/octet-stream";
  const stored = await put(key, Buffer.from(await upstream.arrayBuffer()), {
    contentType,
  });
  uploaded.set(oldUrl, stored.url);
  return stored.url;
}

function rewriteText(value: string, map: Map<string, string>): string {
  let next = value;
  for (const [from, to] of map) {
    next = next.split(from).join(to);
  }
  return next;
}

async function main() {
  if (dryRun) {
    console.log("=== DRY RUN (no changes will be made) ===\n");
  }

  const allBlogs = await db.select().from(blogs);
  const allWork = await db.select().from(workExperiences);
  const allCerts = await db.select().from(certifications);
  const [config] = await db.select().from(siteConfig);

  const vercelUrls = new Set<string>();

  for (const blog of allBlogs) {
    for (const url of extractBlobUrls(blog.imageUrl, blog.blogPost)) {
      if (isVercelBlobUrl(url)) vercelUrls.add(url);
    }
  }
  for (const row of allWork) {
    if (isVercelBlobUrl(row.imageSrc)) vercelUrls.add(row.imageSrc);
  }
  for (const row of allCerts) {
    if (isVercelBlobUrl(row.link) && isPublicObjectUrl(row.link)) {
      vercelUrls.add(row.link);
    }
  }
  if (config?.profileImageUrl && isVercelBlobUrl(config.profileImageUrl)) {
    vercelUrls.add(config.profileImageUrl);
  }

  console.log(`Found ${vercelUrls.size} Vercel Blob URL(s)\n`);

  for (const url of vercelUrls) {
    try {
      const next = await migrateUrl(url);
      console.log(`${dryRun ? "WOULD COPY" : "copied"}: ${url} -> ${next}`);
    } catch (error) {
      console.error(
        `FAIL: ${url}`,
        error instanceof Error ? error.message : error,
      );
    }
  }

  if (dryRun) {
    console.log("\nDone (dry run).");
    return;
  }

  for (const blog of allBlogs) {
    const imageUrl = blog.imageUrl
      ? rewriteText(blog.imageUrl, uploaded)
      : blog.imageUrl;
    const blogPost = rewriteText(blog.blogPost, uploaded);
    if (imageUrl === blog.imageUrl && blogPost === blog.blogPost) continue;
    await db
      .update(blogs)
      .set({ imageUrl, blogPost, updatedAt: new Date() })
      .where(eq(blogs.id, blog.id));
    console.log(`updated blog ${blog.slug ?? blog.id}`);
  }

  for (const row of allWork) {
    const imageSrc = rewriteText(row.imageSrc, uploaded);
    if (imageSrc === row.imageSrc) continue;
    await db
      .update(workExperiences)
      .set({ imageSrc, updatedAt: new Date() })
      .where(eq(workExperiences.id, row.id));
    console.log(`updated work ${row.id}`);
  }

  for (const row of allCerts) {
    const link = rewriteText(row.link, uploaded);
    if (link === row.link) continue;
    await db
      .update(certifications)
      .set({ link, updatedAt: new Date() })
      .where(eq(certifications.id, row.id));
    console.log(`updated certification ${row.id}`);
  }

  if (config?.profileImageUrl) {
    const profileImageUrl = rewriteText(config.profileImageUrl, uploaded);
    if (profileImageUrl !== config.profileImageUrl) {
      await db
        .update(siteConfig)
        .set({ profileImageUrl, updatedAt: new Date() })
        .where(eq(siteConfig.id, config.id));
      console.log("updated site profile image");
    }
  }

  console.log(`\nDone. Copied ${uploaded.size} object(s).`);
}

main().catch((error) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
