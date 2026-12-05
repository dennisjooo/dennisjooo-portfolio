import { unstable_cache } from "next/cache";
import { z } from "zod";
import { DEFAULT_PAGE_SIZE } from "@/config/limits";
import { appendShotAudit } from "@/data-access/audit/postgres-audit-event-repository";
import {
  countShotsByStatus,
  findAllShots,
  findShotById,
  findShotIdByImageSha256,
  hardDeleteShot,
  isDuplicatePhotoError,
  reactivateShot,
  setShotKept,
  softDeleteShot,
} from "@/data-access/shot/postgres-shot-repository";
import { CACHE_CONFIG, CONTENT_CACHE_TAG } from "@/lib/constants/cache";
import { createTRPCRouter } from "@/lib/trpc/init";
import { revalidateContent } from "@/lib/trpc/revalidate";
import { appError } from "@/lib/trpc/shotErrors";
import {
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
  type ShotListInput,
} from "@/schemas/shot";
import {
  ShotAdminDtoSchema,
  ShotAdminPageSchema,
  ShotNeighborsDtoSchema,
  ShotPublicDetailDtoSchema,
  ShotPublicPageSchema,
} from "@/schemas/shot-dto";
import { DEFAULT_SHOT_SORT } from "@/schemas/shot-sort";
import {
  createShot,
  getPublicShot,
  getPublicShotNeighbors,
  listPublicShots,
  updateShot,
} from "@/server/shot/shot-service";
import { adminProcedure, procedure } from "@/server/trpc/init";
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

function assertOwnUrls(urls: { imageUrl: string; thumbUrl: string }) {
  const issues = foreignUrlIssues(urls);
  if (issues.length > 0) throw appError("validation_failed", issues);
}

function rethrowDuplicatePhoto(error: unknown): never {
  if (isDuplicatePhotoError(error)) {
    throw appError("validation_failed", [
      { path: "imageUrl", message: PHOTO_DUPLICATE_MESSAGE },
    ]);
  }
  throw error;
}

function found(shot: Shot | null): Shot {
  if (!shot) throw appError("not_found");
  return shot;
}

/** Idempotent writes change nothing when the shot is already in the wanted state. */
async function writtenOrCurrent(id: string, written: Shot | null) {
  return toShotAdminDto(written ?? found(await findShotById(id)));
}

async function loadPublicPage(input: ShotListInput) {
  return toPageDto(await listPublicShots(input), toShotPublicDto);
}

const loadDefaultGallery = unstable_cache(
  () => loadPublicPage(ShotListInputSchema.parse({})),
  ["shot-gallery"],
  { revalidate: CACHE_CONFIG.REVALIDATE, tags: [CONTENT_CACHE_TAG] },
);

function isDefaultGallery(input: ShotListInput): boolean {
  return (
    !input.cursor &&
    input.sort === DEFAULT_SHOT_SORT.key &&
    input.direction === DEFAULT_SHOT_SORT.direction &&
    input.limit === DEFAULT_PAGE_SIZE
  );
}

const shotWriteProcedure = adminProcedure.use(async ({ next }) => {
  const result = await next();
  if (result.ok) revalidateContent();
  return result;
});

export const shotsRouter = createTRPCRouter({
  list: procedure
    .input(ShotListInputSchema)
    .output(ShotPublicPageSchema)
    .query(({ input }) =>
      isDefaultGallery(input) ? loadDefaultGallery() : loadPublicPage(input),
    ),

  byId: procedure
    .input(ShotByIdInputSchema)
    .output(ShotPublicDetailDtoSchema)
    .query(async ({ input }) =>
      toShotPublicDetailDto(found(await getPublicShot(input.id))),
    ),

  neighbors: procedure
    .input(ShotNeighborsInputSchema)
    .output(ShotNeighborsDtoSchema)
    .query(async ({ input }) => {
      const shot = found(await getPublicShot(input.id));
      const { previous, next } = await getPublicShotNeighbors(shot, {
        key: input.sort,
        direction: input.direction,
      });
      return {
        previous: previous && toShotPublicDto(previous),
        next: next && toShotPublicDto(next),
      };
    }),

  adminList: adminProcedure
    .input(AdminShotTableInputSchema)
    .output(ShotAdminPageSchema)
    .query(async ({ input: { page, ...query } }) => {
      const { items, total } = await findAllShots({
        ...query,
        skip: (page - 1) * query.limit,
      });
      const hasMore = page * query.limit < total;
      return {
        items: items.map(toShotAdminDto),
        pagination: {
          limit: query.limit,
          hasMore,
          nextCursor: hasMore ? String(page + 1) : null,
          total,
        },
      };
    }),

  adminCounts: adminProcedure
    .output(z.strictObject({ live: z.number(), hidden: z.number() }))
    .query(async () => {
      const counts = await countShotsByStatus();
      return { live: counts.Active, hidden: counts.Deactive };
    }),

  adminById: adminProcedure
    .input(ShotByIdInputSchema)
    .output(ShotAdminDtoSchema)
    .query(async ({ input }) =>
      toShotAdminDto(found(await findShotById(input.id))),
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
      const owner = await findShotIdByImageSha256(input.sha256);
      return { inUse: owner !== null && owner !== input.exceptId };
    }),

  create: shotWriteProcedure
    .input(ShotCreateRequestSchema)
    .output(ShotAdminDtoSchema)
    .mutation(async ({ ctx, input: { idempotencyKey, ...content } }) => {
      assertOwnUrls(content);
      try {
        const shot = await createShot({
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
      const current = found(await findShotById(input.id));
      assertOwnUrls(input.shot);
      const updated = await updateShot(current, input.shot, ctx.actorSub).catch(
        rethrowDuplicatePhoto,
      );
      if (!updated) throw appError("conflict");
      if (
        current.imageUrl !== updated.imageUrl ||
        current.thumbUrl !== updated.thumbUrl
      ) {
        deleteShotObjects(current);
      }
      return toShotAdminDto(updated);
    }),

  remove: shotWriteProcedure
    .input(ShotByIdInputSchema)
    .output(ShotAdminDtoSchema)
    .mutation(async ({ ctx, input }) => {
      const removed = await softDeleteShot(input.id, ctx.actorSub);
      if (removed) {
        await appendShotAudit({
          sub: ctx.actorSub,
          shotId: removed.id,
          action: "soft-delete",
          at: new Date(),
        });
      }
      return writtenOrCurrent(input.id, removed);
    }),

  hardRemove: shotWriteProcedure
    .input(ShotByIdInputSchema)
    .output(ShotAdminDtoSchema)
    .mutation(async ({ ctx, input }) => {
      const shot = found(await hardDeleteShot(input.id));
      await appendShotAudit({
        sub: ctx.actorSub,
        shotId: shot.id,
        action: "hard-delete",
        at: new Date(),
      });
      deleteShotObjects(shot);
      return toShotAdminDto(shot);
    }),

  reactivate: shotWriteProcedure
    .input(ShotByIdInputSchema)
    .output(ShotAdminDtoSchema)
    .mutation(async ({ ctx, input }) =>
      writtenOrCurrent(input.id, await reactivateShot(input.id, ctx.actorSub)),
    ),

  setKept: shotWriteProcedure
    .input(ShotSetKeptInputSchema)
    .output(ShotAdminDtoSchema)
    .mutation(async ({ ctx, input }) =>
      writtenOrCurrent(
        input.id,
        await setShotKept(input.id, input.isKept, ctx.actorSub),
      ),
    ),
});
