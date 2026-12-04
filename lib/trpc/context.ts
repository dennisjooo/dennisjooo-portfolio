import { auth } from "@clerk/nextjs/server";

export async function createTRPCContext(opts: { headers: Headers }) {
  const { userId } = await auth();
  return {
    headers: opts.headers,
    userId: userId ?? null,
  };
}

export type TRPCContext = Awaited<ReturnType<typeof createTRPCContext>>;
