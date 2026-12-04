import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
} from "@/lib/trpc/init";
import { logger } from "@/server/logging/logger";
import { resolveRequestId } from "@/server/logging/request-id";

export const router = createTRPCRouter;

function requestLog(headers: Headers) {
  return logger.child({ requestId: resolveRequestId(headers) });
}

export const procedure = publicProcedure.use(({ ctx, next }) =>
  next({ ctx: { log: requestLog(ctx.headers) } }),
);

export const adminProcedure = protectedProcedure.use(({ ctx, next }) =>
  next({ ctx: { log: requestLog(ctx.headers), actorSub: ctx.userId } }),
);
