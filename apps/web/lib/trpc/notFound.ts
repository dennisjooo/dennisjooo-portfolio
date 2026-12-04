import { TRPCError } from "@trpc/server";

export function notFound(entityName: string): never {
  throw new TRPCError({
    code: "NOT_FOUND",
    message: `${entityName} not found`,
  });
}
