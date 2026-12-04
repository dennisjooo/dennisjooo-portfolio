import { TRPCError } from "@trpc/server";
import { headers } from "next/headers";
import { createCallerFactory } from "@/lib/trpc/init";
import { shotsRouter } from "@/server/trpc/routers/shots";

const createCaller = createCallerFactory(shotsRouter);

export async function getShotsCaller() {
  return createCaller({ headers: await headers(), userId: null });
}

export function isNotFoundError(error: unknown): boolean {
  return error instanceof TRPCError && error.code === "NOT_FOUND";
}
