import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { toErrorEnvelope } from "@/server/trpc/errors";
import type { TRPCContext } from "./context";

const t = initTRPC.context<TRPCContext>().create({
  transformer: superjson,
  errorFormatter({ shape, error, path }) {
    if (!/^(shots|uploads)\./.test(path ?? "")) return shape;
    // Shot forms read field errors from this envelope; stack and path are dropped.
    const envelope = toErrorEnvelope(error);
    return {
      code: shape.code,
      message: envelope.message,
      data: {
        code: envelope.code,
        details: envelope.details,
        httpStatus: shape.data.httpStatus,
      },
    };
  },
});

export const createTRPCRouter = t.router;
export const createCallerFactory = t.createCallerFactory;
export const publicProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.userId) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Unauthorized" });
  }
  return next({
    ctx: {
      ...ctx,
      userId: ctx.userId,
    },
  });
});
