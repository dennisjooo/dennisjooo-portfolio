import { z } from "zod";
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
import { createTRPCRouter, protectedProcedure } from "@/lib/trpc/init";
import { revalidateContent } from "@/lib/trpc/revalidate";
import { appError } from "@/lib/trpc/shotErrors";
import {
  AdminShotTableInputSchema,
  ImageSha256Schema,
  PHOTO_DUPLICATE_MESSAGE,
  ShotByIdInputSchema,
  ShotCreateRequestSchema,
  ShotIdSchema,
  ShotSetKeptInputSchema,
  ShotUpdateRequestSchema,
} from "@/schemas/shot";
import { ShotAdminDtoSchema, ShotAdminPageSchema } from "@/schemas/shot-dto";
import { createShot, updateShot } from "@/server/shot/shot-service";
import { toShotAdminDto } from "@/server/shot/shot-dto";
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

const shotWriteProcedure = protectedProcedure.use(async ({ next }) => {
  const result = await next();
  if (result.ok) revalidateContent();
  return result;
});

export const shotsRouter = createTRPCRouter({
  adminList: protectedProcedure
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

  adminCounts: protectedProcedure
    .output(z.strictObject({ live: z.number(), hidden: z.number() }))
    .query(async () => {
      const counts = await countShotsByStatus();
      return { live: counts.Active, hidden: counts.Deactive };
    }),

  adminById: protectedProcedure
    .input(ShotByIdInputSchema)
    .output(ShotAdminDtoSchema)
    .query(async ({ input }) =>
      toShotAdminDto(found(await findShotById(input.id))),
    ),

  imageHashInUse: protectedProcedure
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
          actorSub: ctx.userId,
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
      const updated = await updateShot(current, input.shot, ctx.userId).catch(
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
      const removed = await softDeleteShot(input.id, ctx.userId);
      if (removed) {
        await appendShotAudit({
          sub: ctx.userId,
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
        sub: ctx.userId,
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
      writtenOrCurrent(input.id, await reactivateShot(input.id, ctx.userId)),
    ),

  setKept: shotWriteProcedure
    .input(ShotSetKeptInputSchema)
    .output(ShotAdminDtoSchema)
    .mutation(async ({ ctx, input }) =>
      writtenOrCurrent(
        input.id,
        await setShotKept(input.id, input.isKept, ctx.userId),
      ),
    ),
});
