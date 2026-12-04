import { z } from "zod";
import { appendShotAudit } from "@/data-access/audit/postgres-audit-event-repository";
import { shotRepository } from "@/data-access/shot/postgres-shot-repository";
import { isDuplicateKeyError } from "@/domain/shot/shot";
import {
  createShot,
  getPublicShot,
  getPublicShotNeighbors,
  isImageSha256TakenByOther,
  listAdminShots,
  listPublicShots,
  reactivateShot,
  setShotKept,
  softDeleteShot,
  updateShot,
} from "@/domain/shot/shot-service";
import { appError } from "@/lib/trpc/shotErrors";
import {
  AdminShotListInputSchema,
  AdminShotTableInputSchema,
  ImageSha256Schema,
  PHOTO_DUPLICATE_MESSAGE,
  ShotByIdInputSchema,
  ShotCreateRequestSchema,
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
import {
  getCachedGallery,
  invalidateGallery,
  isCachedGalleryView,
} from "@/server/cache/gallery-cache";
import { adminProcedure, procedure, router } from "@/server/trpc/init";
import {
  toPageDto,
  toShotAdminDto,
  toShotPublicDetailDto,
  toShotPublicDto,
} from "@/server/trpc/shot-dto";
import {
  deleteShotObjects,
  foreignUrlIssues,
} from "@/server/upload/shot-storage";
import type { Shot } from "@/domain/shot/shot";
import type { Logger } from "@/server/logging/logger";

function assertOwnUrls(urls: { imageUrl: string; thumbUrl: string }) {
  const issues = foreignUrlIssues(urls);
  if (issues.length > 0) throw appError("validation_failed", issues);
}

function duplicatePhotoError() {
  return appError("validation_failed", [
    { path: "imageUrl", message: PHOTO_DUPLICATE_MESSAGE },
  ]);
}

async function assertImageHashFree(
  sha256: string | undefined,
  exceptId?: string,
) {
  if (!sha256) return;
  const owner = await shotRepository.findShotIdByImageSha256(sha256);
  if (isImageSha256TakenByOther(owner, exceptId)) {
    throw duplicatePhotoError();
  }
}

function rethrowDuplicatePhoto(error: unknown): never {
  if (isDuplicateKeyError(error)) throw duplicatePhotoError();
  throw error;
}

async function deleteStoredObjects(log: Logger, shot: Shot) {
  const keys = await deleteShotObjects(shot);
  if (keys.length > 0) log.warn({ keys }, "blob delete failed");
}

function found(shot: Shot | null): Shot {
  if (!shot) throw appError("not_found");
  return shot;
}

const shotWriteProcedure = adminProcedure.use(async ({ next }) => {
  const result = await next();
  if (result.ok) invalidateGallery();
  return result;
});

export const shotsRouter = router({
  list: procedure
    .input(ShotListInputSchema)
    .output(ShotPublicPageSchema)
    .query(({ input }) => {
      const load = async () =>
        toPageDto(
          await listPublicShots(shotRepository, input),
          toShotPublicDto,
        );
      return isCachedGalleryView(input) ? getCachedGallery(load) : load();
    }),

  byId: procedure
    .input(ShotByIdInputSchema)
    .output(ShotPublicDetailDtoSchema)
    .query(async ({ input }) =>
      toShotPublicDetailDto(
        found(await getPublicShot(shotRepository, input.id)),
      ),
    ),

  neighbors: procedure
    .input(ShotNeighborsInputSchema)
    .output(ShotNeighborsDtoSchema)
    .query(async ({ input }) => {
      const shot = found(await getPublicShot(shotRepository, input.id));
      const { previous, next } = await getPublicShotNeighbors(
        shotRepository,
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
    .query(async ({ input }) => {
      const page = await listAdminShots(shotRepository, input);
      const hasMore = page.page < page.pageCount;
      return {
        items: page.items.map(toShotAdminDto),
        pagination: {
          limit: input.limit,
          hasMore,
          nextCursor: hasMore ? String(page.page + 1) : null,
          total: page.total,
        },
      };
    }),

  adminCounts: adminProcedure
    .output(z.strictObject({ live: z.number(), hidden: z.number() }))
    .query(async () => {
      const total = async (status: "Active" | "Deactive") =>
        (
          await listAdminShots(
            shotRepository,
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
    .query(async ({ input }) =>
      toShotAdminDto(found(await shotRepository.findShotById(input.id))),
    ),

  imageHashInUse: adminProcedure
    .input(
      z.strictObject({
        sha256: ImageSha256Schema,
        exceptId: ShotIdSchema.optional(),
      }),
    )
    .output(z.strictObject({ inUse: z.boolean() }))
    .query(async ({ input }) => {
      const owner = await shotRepository.findShotIdByImageSha256(input.sha256);
      return { inUse: isImageSha256TakenByOther(owner, input.exceptId) };
    }),

  create: shotWriteProcedure
    .input(ShotCreateRequestSchema)
    .output(ShotAdminDtoSchema)
    .mutation(async ({ ctx, input: { idempotencyKey, ...content } }) => {
      assertOwnUrls(content);
      await assertImageHashFree(content.imageSha256);
      try {
        const shot = await createShot(shotRepository, {
          content,
          idempotencyKey,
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
      const current = found(await shotRepository.findShotById(input.id));
      assertOwnUrls(input.shot);
      await assertImageHashFree(input.shot.imageSha256, current.id);
      let result;
      try {
        result = await updateShot(shotRepository, {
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
        await deleteStoredObjects(ctx.log, current);
      }
      return toShotAdminDto(result.shot);
    }),

  remove: shotWriteProcedure
    .input(ShotByIdInputSchema)
    .output(ShotAdminDtoSchema)
    .mutation(async ({ ctx, input }) => {
      const current = found(await shotRepository.findShotById(input.id));
      const shot = found(
        await softDeleteShot(shotRepository, {
          id: input.id,
          actorSub: ctx.actorSub,
        }),
      );
      if (current.recordStatus === "Active") {
        await appendShotAudit({
          sub: ctx.actorSub,
          shotId: shot.id,
          action: "soft-delete",
          at: new Date(),
        });
      }
      return toShotAdminDto(shot);
    }),

  hardRemove: shotWriteProcedure
    .input(ShotByIdInputSchema)
    .output(ShotAdminDtoSchema)
    .mutation(async ({ ctx, input }) => {
      const shot = found(await shotRepository.hardDeleteShot(input.id));
      await appendShotAudit({
        sub: ctx.actorSub,
        shotId: shot.id,
        action: "hard-delete",
        at: new Date(),
      });
      await deleteStoredObjects(ctx.log, shot);
      return toShotAdminDto(shot);
    }),

  reactivate: shotWriteProcedure
    .input(ShotByIdInputSchema)
    .output(ShotAdminDtoSchema)
    .mutation(async ({ ctx, input }) =>
      toShotAdminDto(
        found(
          await reactivateShot(shotRepository, {
            id: input.id,
            actorSub: ctx.actorSub,
          }),
        ),
      ),
    ),

  setKept: shotWriteProcedure
    .input(ShotSetKeptInputSchema)
    .output(ShotAdminDtoSchema)
    .mutation(async ({ ctx, input }) =>
      toShotAdminDto(
        found(
          await setShotKept(shotRepository, {
            ...input,
            actorSub: ctx.actorSub,
          }),
        ),
      ),
    ),
});
