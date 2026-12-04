import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
} from "@/lib/trpc/init";
import { createShotDeps } from "@/server/trpc/context";

export const router = createTRPCRouter;

export const procedure = publicProcedure.use(async ({ ctx, next }) =>
  next({ ctx: await createShotDeps(ctx.headers) }),
);

export const adminProcedure = protectedProcedure.use(async ({ ctx, next }) =>
  next({
    ctx: { ...(await createShotDeps(ctx.headers)), actorSub: ctx.userId },
  }),
);
