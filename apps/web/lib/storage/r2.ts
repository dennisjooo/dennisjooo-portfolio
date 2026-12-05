import {
  CopyObjectCommand,
  DeleteObjectsCommand,
  HeadBucketCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { after } from "next/server";
import { getEnv } from "@/config/env";
import { isLegacyBlobUrl, isUrlOnOrigin } from "@/lib/storage/urls";

export type StoredObject = {
  url: string;
  pathname: string;
};

let client: S3Client | null = null;

export function r2Config() {
  const env = getEnv();
  return {
    accountId: env.R2_ACCOUNT_ID,
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    bucket: env.R2_BUCKET,
    publicOrigin: env.R2_PUBLIC_ORIGIN,
  };
}

export function r2Endpoint(): string {
  return `https://${r2Config().accountId}.r2.cloudflarestorage.com`;
}

function r2Client(): S3Client {
  if (client) return client;
  const config = r2Config();
  client = new S3Client({
    region: "auto",
    endpoint: r2Endpoint(),
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  return client;
}

export function publicObjectUrl(pathname: string): string {
  const key = pathname.replace(/^\//, "");
  const encoded = key.split("/").map(encodeURIComponent).join("/");
  return `${r2Config().publicOrigin}/${encoded}`;
}

/** Only our own objects, so a foreign URL with the same path cannot delete ours. */
function isOwnUrl(url: string): boolean {
  return isUrlOnOrigin(url, r2Config().publicOrigin) || isLegacyBlobUrl(url);
}

function objectKeyFromUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const key = decodeURIComponent(parsed.pathname.replace(/^\//, ""));
    return key || null;
  } catch {
    return null;
  }
}

async function toBuffer(body: Buffer | Uint8Array | Blob): Promise<Buffer> {
  if (Buffer.isBuffer(body)) return body;
  if (body instanceof Uint8Array) return Buffer.from(body);
  return Buffer.from(await body.arrayBuffer());
}

export async function put(
  pathname: string,
  body: Buffer | Uint8Array | Blob,
  options: { contentType: string },
): Promise<StoredObject> {
  const key = pathname.replace(/^\//, "");
  await r2Client().send(
    new PutObjectCommand({
      Bucket: r2Config().bucket,
      Key: key,
      Body: await toBuffer(body),
      ContentType: options.contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
  return { pathname: key, url: publicObjectUrl(key) };
}

export async function del(urls: string | string[]): Promise<void> {
  const keys = (Array.isArray(urls) ? urls : [urls])
    .filter(isOwnUrl)
    .map((url) => objectKeyFromUrl(url))
    .filter((key): key is string => Boolean(key));
  if (keys.length === 0) return;

  const { bucket } = r2Config();
  for (let i = 0; i < keys.length; i += 1000) {
    const { Errors } = await r2Client().send(
      new DeleteObjectsCommand({
        Bucket: bucket,
        Delete: {
          Objects: keys.slice(i, i + 1000).map((Key) => ({ Key })),
          Quiet: true,
        },
      }),
    );
    if (Errors?.length) {
      throw new Error(
        `Not deleted: ${Errors.map((error) => error.Key).join(", ")}`,
      );
    }
  }
}

export async function list(options: { prefix: string }): Promise<{
  blobs: StoredObject[];
}> {
  const { bucket } = r2Config();
  const blobs: StoredObject[] = [];
  let continuationToken: string | undefined;

  do {
    const page = await r2Client().send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: options.prefix,
        ContinuationToken: continuationToken,
      }),
    );
    for (const item of page.Contents ?? []) {
      if (!item.Key || item.Key.endsWith("/")) continue;
      blobs.push({ pathname: item.Key, url: publicObjectUrl(item.Key) });
    }
    continuationToken = page.IsTruncated
      ? page.NextContinuationToken
      : undefined;
  } while (continuationToken);

  return { blobs };
}

export async function copy(
  sourceUrl: string,
  destinationPath: string,
): Promise<StoredObject> {
  const sourceKey = objectKeyFromUrl(sourceUrl);
  const destKey = destinationPath.replace(/^\//, "");
  const { bucket, publicOrigin } = r2Config();

  if (sourceKey && isUrlOnOrigin(sourceUrl, publicOrigin)) {
    await r2Client().send(
      new CopyObjectCommand({
        Bucket: bucket,
        CopySource: `${bucket}/${sourceKey}`,
        Key: destKey,
      }),
    );
    return { pathname: destKey, url: publicObjectUrl(destKey) };
  }

  const upstream = await fetch(sourceUrl);
  if (!upstream.ok) {
    throw new Error(`Failed to copy object (${upstream.status})`);
  }
  const contentType =
    upstream.headers.get("content-type") ?? "application/octet-stream";
  return put(destKey, Buffer.from(await upstream.arrayBuffer()), {
    contentType,
  });
}

/** Cleanup after a database write. A failure leaves an orphan, never a failed request. */
export function deleteInBackground(urls: string[]): void {
  if (urls.length === 0) return;
  after(() =>
    del(urls).catch((err) => console.error("Failed to delete objects:", err)),
  );
}

export async function pingR2(): Promise<void> {
  await r2Client().send(new HeadBucketCommand({ Bucket: r2Config().bucket }));
}
