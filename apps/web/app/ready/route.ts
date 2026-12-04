import { isDbReachable } from "@/data-access/pg-connection";
import { isDraining } from "@/server/lifecycle/graceful-shutdown";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const isReady = !isDraining() && (await isDbReachable());
  return Response.json(
    { status: isReady ? "ready" : "unavailable" },
    { status: isReady ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
