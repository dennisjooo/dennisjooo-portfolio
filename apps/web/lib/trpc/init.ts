import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { toErrorEnvelope } from "./shotErrors";
import type { TRPCContext } from "./context";

const shotErrors = new WeakSet<TRPCError>();

const t = initTRPC.context<TRPCContext>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    if (!shotErrors.has(error)) return shape;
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
export const publicProcedure = t.procedure;

const requireUser = t.middleware(({ ctx, next }) => {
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

export const protectedProcedure = t.procedure.use(requireUser);

/** `protectedProcedure` whose failures reach the client as the shot error envelope. */
export const shotProcedure = t.procedure
  .use(async ({ next }) => {
    const result = await next();
    if (!result.ok) shotErrors.add(result.error);
    return result;
  })
  .use(requireUser);
