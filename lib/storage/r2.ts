import {
  CopyObjectCommand,
  DeleteObjectsCommand,
  HeadBucketCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

export type StoredObject = {
  url: string;
  pathname: string;
};

type R2Config = {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  publicOrigin: string;
};

let client: S3Client | null = null;
let cachedConfig: R2Config | null = null;

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is not configured`);
  }
  return value;
}

export function r2Config(): R2Config {
  if (cachedConfig) return cachedConfig;
  cachedConfig = {
    accountId: requiredEnv("R2_ACCOUNT_ID"),
    accessKeyId: requiredEnv("R2_ACCESS_KEY_ID"),
    secretAccessKey: requiredEnv("R2_SECRET_ACCESS_KEY"),
    bucket: requiredEnv("R2_BUCKET"),
    publicOrigin: requiredEnv("R2_PUBLIC_ORIGIN").replace(/\/$/, ""),
  };
  return cachedConfig;
}

function r2Client(): S3Client {
  if (client) return client;
  const config = r2Config();
  client = new S3Client({
    region: "auto",
    endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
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

export function objectKeyFromUrl(url: string): string | null {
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
    .map((url) => objectKeyFromUrl(url))
    .filter((key): key is string => Boolean(key));
  if (keys.length === 0) return;

  const { bucket } = r2Config();
  for (let i = 0; i < keys.length; i += 1000) {
    await r2Client().send(
      new DeleteObjectsCommand({
        Bucket: bucket,
        Delete: {
          Objects: keys.slice(i, i + 1000).map((Key) => ({ Key })),
          Quiet: true,
        },
      }),
    );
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
  const sameBucket =
    sourceKey &&
    (() => {
      try {
        return new URL(sourceUrl).origin === publicOrigin;
      } catch {
        return false;
      }
    })();

  if (sameBucket && sourceKey) {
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

export async function pingR2(): Promise<void> {
  await r2Client().send(new HeadBucketCommand({ Bucket: r2Config().bucket }));
}
