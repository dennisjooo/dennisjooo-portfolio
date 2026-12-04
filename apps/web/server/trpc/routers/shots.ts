import { z } from "zod";
import { objectKeyFromPublicUrl } from "@/schemas/upload";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import {
  createShot,
  findShotIdByImageSha256,
  getAdminShot,
  getPublicShot,
  getPublicShotNeighbors,
  hardDeleteShot,
  isImageSha256TakenByOther,
  listAdminShots,
  listPublicShots,
  reactivateShot,
  setShotKept,
  softDeleteShot,
  updateShot,
} from "@/domain/shot/shot-service";
import {
  AdminShotListInputSchema,
  AdminShotTableInputSchema,
  IdempotencyKeySchema,
  ImageSha256Schema,
  ShotByIdInputSchema,
  ShotCreateSchema,
  ShotIdSchema,
  ShotListInputSchema,
  ShotNeighborsInputSchema,
  ShotSetKeptInputSchema,
  ShotUpdateRequestSchema,
} from "@/schemas/shot";
import {
  ShotAdminDtoSchema,
  ShotAdminPageSchema,
  ShotNeighborsDtoSchema,
  ShotPublicDetailDtoSchema,
  ShotPublicPageSchema,
} from "@/schemas/shot-dto";
import { isDuplicateKeyError } from "@/domain/shot/shot";
import { isCachedGalleryView } from "@/server/cache/gallery-cache";
import type { ShotDeps } from "@/server/trpc/context";
import { appError } from "@/server/trpc/errors";
import { adminProcedure, procedure, router } from "@/server/trpc/init";
import {
  toPageDto,
  toShotAdminDto,
  toShotPublicDetailDto,
  toShotPublicDto,
} from "@/server/trpc/shot-dto";
import { blobUrlFieldIssues } from "@/server/upload/blob-urls";

function assertBlobUrls(
  ctx: ShotDeps,
  urls: {
    imageUrl: string;
    thumbUrl: string;
  },
) {
  const issues = blobUrlFieldIssues(ctx.blobPublicOrigin, urls);
  if (issues.length > 0) throw appError("validation_failed", issues);
}

function duplicatePhotoError() {
  return appError("validation_failed", [
    { path: "imageUrl", message: SHOT_COPY.form.photoDuplicate },
  ]);
}

async function assertImageHashFree(
  ctx: ShotDeps,
  sha256: string | undefined,
  exceptId?: string,
) {
  if (!sha256) return;
  const owner = await findShotIdByImageSha256(ctx.repository, sha256);
  if (isImageSha256TakenByOther(owner, exceptId)) {
    throw duplicatePhotoError();
  }
}

function rethrowDuplicatePhoto(error: unknown): never {
  if (isDuplicateKeyError(error)) throw duplicatePhotoError();
  throw error;
}

async function deleteStoredObjects(
  ctx: ShotDeps,
  urls: { imageUrl: string; thumbUrl: string },
) {
  const keys = [
    ...new Set(
      [
        objectKeyFromPublicUrl(urls.imageUrl, ctx.blobPublicOrigin),
        objectKeyFromPublicUrl(urls.thumbUrl, ctx.blobPublicOrigin),
      ].filter((key): key is string => key !== null),
    ),
  ];
  if (keys.length === 0) return;
  const result = await ctx.upload.deleteObjects(keys);
  if (!result.ok) {
    ctx.log.warn({ keys, code: result.code }, "blob delete failed");
  }
}

const shotWriteProcedure = adminProcedure.use(async ({ ctx, next }) => {
  const result = await next();
  if (result.ok) ctx.galleryCache.invalidate();
  return result;
});

export const shotsRouter = router({
  list: procedure
    .input(ShotListInputSchema)
    .output(ShotPublicPageSchema)
    .query(async ({ ctx, input }) => {
      const load = async () =>
        toPageDto(
          await listPublicShots(ctx.repository, input),
          toShotPublicDto,
        );
      return isCachedGalleryView(input)
        ? ctx.galleryCache.getOrLoad(load)
        : load();
    }),

  byId: procedure
    .input(ShotByIdInputSchema)
    .output(ShotPublicDetailDtoSchema)
    .query(async ({ ctx, input }) => {
      const shot = await getPublicShot(ctx.repository, input.id);
      if (!shot) throw appError("not_found");
      return toShotPublicDetailDto(shot);
    }),

  neighbors: procedure
    .input(ShotNeighborsInputSchema)
    .output(ShotNeighborsDtoSchema)
    .query(async ({ ctx, input }) => {
      const shot = await getPublicShot(ctx.repository, input.id);
      if (!shot) throw appError("not_found");
      const { previous, next } = await getPublicShotNeighbors(
        ctx.repository,
        shot,
        { key: input.sort, direction: input.direction },
      );
      return {
        previous: previous && toShotPublicDto(previous),
        next: next && toShotPublicDto(next),
      };
    }),

  adminList: adminProcedure
    .input(AdminShotTableInputSchema)
    .output(ShotAdminPageSchema)
    .query(async ({ ctx, input }) => {
      const page = await listAdminShots(ctx.repository, input);
      return {
        items: page.items.map(toShotAdminDto),
        pagination: {
          limit: input.limit,
          hasMore: page.page < page.pageCount,
          nextCursor: page.page < page.pageCount ? String(page.page + 1) : null,
          total: page.total,
        },
      };
    }),

  adminCounts: adminProcedure
    .output(z.strictObject({ live: z.number(), hidden: z.number() }))
    .query(async ({ ctx }) => {
      const total = async (status: "Active" | "Deactive") =>
        (
          await listAdminShots(
            ctx.repository,
            AdminShotListInputSchema.parse({ status, limit: 1 }),
          )
        ).total;
      const [live, hidden] = await Promise.all([
        total("Active"),
        total("Deactive"),
      ]);
      return { live, hidden };
    }),

  adminById: adminProcedure
    .input(ShotByIdInputSchema)
    .output(ShotAdminDtoSchema)
    .query(async ({ ctx, input }) => {
      const shot = await getAdminShot(ctx.repository, input.id);
      if (!shot) throw appError("not_found");
      return toShotAdminDto(shot);
    }),

  imageHashInUse: adminProcedure
    .input(
      z.strictObject({
        sha256: ImageSha256Schema,
        exceptId: ShotIdSchema.optional(),
      }),
    )
    .output(z.strictObject({ inUse: z.boolean() }))
    .query(async ({ ctx, input }) => {
      const owner = await findShotIdByImageSha256(ctx.repository, input.sha256);
      return {
        inUse: isImageSha256TakenByOther(owner, input.exceptId),
      };
    }),

  create: shotWriteProcedure
    .input(ShotCreateSchema)
    .output(ShotAdminDtoSchema)
    .mutation(async ({ ctx, input }) => {
      assertBlobUrls(ctx, input);
      await assertImageHashFree(ctx, input.imageSha256);
      const key = IdempotencyKeySchema.safeParse(ctx.idempotencyKey);
      if (!key.success) {
        throw appError("validation_failed", [
          {
            path: "Idempotency-Key",
            message: "Send a UUID Idempotency-Key header.",
          },
        ]);
      }
      try {
        const shot = await createShot(ctx.repository, {
          content: input,
          idempotencyKey: key.data,
          actorSub: ctx.actorSub,
        });
        return toShotAdminDto(shot);
      } catch (error) {
        rethrowDuplicatePhoto(error);
      }
    }),

  update: shotWriteProcedure
    .input(ShotUpdateRequestSchema)
    .output(ShotAdminDtoSchema)
    .mutation(async ({ ctx, input }) => {
      const current = await getAdminShot(ctx.repository, input.id);
      if (!current) throw appError("not_found");
      assertBlobUrls(ctx, input.shot);
      await assertImageHashFree(ctx, input.shot.imageSha256, current.id);
      let result;
      try {
        result = await updateShot(ctx.repository, {
          id: input.id,
          input: input.shot,
          actorSub: ctx.actorSub,
        });
      } catch (error) {
        rethrowDuplicatePhoto(error);
      }
      if (!result.ok) throw appError(result.error);
      if (
        current.imageUrl !== result.shot.imageUrl ||
        current.thumbUrl !== result.shot.thumbUrl
      ) {
        await deleteStoredObjects(ctx, current);
      }
      return toShotAdminDto(result.shot);
    }),

  remove: shotWriteProcedure
    .input(ShotByIdInputSchema)
    .output(ShotAdminDtoSchema)
    .mutation(async ({ ctx, input }) => {
      const current = await getAdminShot(ctx.repository, input.id);
      if (!current) throw appError("not_found");
      const result = await softDeleteShot(ctx.repository, {
        id: input.id,
        actorSub: ctx.actorSub,
      });
      if (!result.ok) throw appError(result.error);
      if (current.recordStatus === "Active") {
        await ctx.appendShotAudit({
          sub: ctx.actorSub,
          shotId: result.shot.id,
          action: "soft-delete",
          at: new Date(),
        });
      }
      return toShotAdminDto(result.shot);
    }),

  hardRemove: shotWriteProcedure
    .input(ShotByIdInputSchema)
    .output(ShotAdminDtoSchema)
    .mutation(async ({ ctx, input }) => {
      const current = await getAdminShot(ctx.repository, input.id);
      if (!current) throw appError("not_found");
      const result = await hardDeleteShot(ctx.repository, {
        id: input.id,
        actorSub: ctx.actorSub,
      });
      if (!result.ok) throw appError(result.error);
      await ctx.appendShotAudit({
        sub: ctx.actorSub,
        shotId: result.shot.id,
        action: "hard-delete",
        at: new Date(),
      });
      await deleteStoredObjects(ctx, result.shot);
      return toShotAdminDto(result.shot);
    }),

  reactivate: shotWriteProcedure
    .input(ShotByIdInputSchema)
    .output(ShotAdminDtoSchema)
    .mutation(async ({ ctx, input }) => {
      const current = await getAdminShot(ctx.repository, input.id);
      if (!current) throw appError("not_found");
      const result = await reactivateShot(ctx.repository, {
        id: input.id,
        actorSub: ctx.actorSub,
      });
      if (!result.ok) throw appError(result.error);
      return toShotAdminDto(result.shot);
    }),

  setKept: shotWriteProcedure
    .input(ShotSetKeptInputSchema)
    .output(ShotAdminDtoSchema)
    .mutation(async ({ ctx, input }) => {
      const current = await getAdminShot(ctx.repository, input.id);
      if (!current) throw appError("not_found");
      const result = await setShotKept(ctx.repository, {
        id: input.id,
        isKept: input.isKept,
        actorSub: ctx.actorSub,
      });
      if (!result.ok) throw appError(result.error);
      return toShotAdminDto(result.shot);
    }),
});
