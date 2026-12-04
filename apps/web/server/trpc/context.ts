import { IDEMPOTENCY_KEY_HEADER } from "@/lib/trpc/headers";
import { appendShotAudit } from "@/data-access/audit/postgres-audit-event-repository";
import { connectDb } from "@/data-access/pg-connection";
import { createShotRepository } from "@/data-access/shot/postgres-shot-repository";
import { getEnv } from "@/config/env";
import type { ShotRepository } from "@/domain/shot/shot-repository";
import type { GalleryCache } from "@/server/cache/gallery-cache";
import { getGalleryCache } from "@/server/cache/gallery-cache-instance";
import { logger, type Logger } from "@/server/logging/logger";
import { resolveRequestId } from "@/server/logging/request-id";
import type { UploadClient } from "@/server/upload/upload-client";
import { getUploadClient } from "@/server/upload/upload-client-instance";

export type ShotAuditEvent = {
  sub: string;
  shotId: string;
  action: "soft-delete" | "hard-delete";
  at: Date;
};

export type ShotDeps = {
  log: Logger;
  repository: ShotRepository;
  idempotencyKey: string | null;
  blobPublicOrigin: string;
  upload: UploadClient;
  galleryCache: GalleryCache;
  appendShotAudit: (event: ShotAuditEvent) => Promise<void>;
};

const repository = createShotRepository();

export async function createShotDeps(headers: Headers): Promise<ShotDeps> {
  await connectDb();
  return {
    log: logger.child({ requestId: resolveRequestId(headers) }),
    repository,
    idempotencyKey: headers.get(IDEMPOTENCY_KEY_HEADER),
    blobPublicOrigin: getEnv().R2_PUBLIC_ORIGIN,
    upload: getUploadClient(),
    galleryCache: getGalleryCache(),
    appendShotAudit,
  };
}
