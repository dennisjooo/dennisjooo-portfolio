import { neon } from "@neondatabase/serverless";
import { auth } from "@clerk/nextjs/server";
import packageJson from "@/package.json";
import { createTRPCRouter, publicProcedure } from "../init";

interface ServiceStatus {
  status: "operational" | "degraded" | "down";
  latency?: number;
  message?: string;
}

interface StatusResponse {
  database: ServiceStatus;
  blobStorage: ServiceStatus;
  auth: ServiceStatus;
  version: string;
  timestamp: string;
  cached: boolean;
  cacheAge?: number;
  stale?: boolean;
}

const CACHE_TTL_MS = 5 * 60 * 1000;
let cachedStatus: StatusResponse | null = null;
let lastChecked = 0;

async function checkDatabase(): Promise<ServiceStatus> {
  const start = Date.now();
  try {
    const DATABASE_URL = process.env.DATABASE_URL;
    if (!DATABASE_URL) {
      return { status: "down", message: "DATABASE_URL not configured" };
    }
    const sql = neon(DATABASE_URL);
    await sql`SELECT 1`;
    return { status: "operational", latency: Date.now() - start };
  } catch (error) {
    console.error("Database check failed:", error);
    return {
      status: "down",
      message: error instanceof Error ? error.message : "Connection failed",
    };
  }
}

async function checkBlobStorage(): Promise<ServiceStatus> {
  const start = Date.now();
  const configured = Boolean(
    process.env.R2_ACCOUNT_ID &&
    process.env.R2_ACCESS_KEY_ID &&
    process.env.R2_SECRET_ACCESS_KEY &&
    process.env.R2_BUCKET &&
    process.env.R2_PUBLIC_ORIGIN,
  );
  if (!configured) {
    return { status: "degraded", message: "R2 is not configured" };
  }
  try {
    const { pingR2 } = await import("@/lib/storage/r2");
    await pingR2();
    return { status: "operational", latency: Date.now() - start };
  } catch (error) {
    return {
      status: "down",
      latency: Date.now() - start,
      message: error instanceof Error ? error.message : "R2 check failed",
    };
  }
}

async function checkAuth(): Promise<ServiceStatus> {
  const start = Date.now();
  try {
    await auth();
    return { status: "operational", latency: Date.now() - start };
  } catch (error) {
    console.error("Auth check failed:", error);
    return {
      status: "down",
      message: error instanceof Error ? error.message : "Auth check failed",
    };
  }
}

async function fetchFreshStatus(): Promise<StatusResponse> {
  const [database, blobStorage, authStatus] = await Promise.all([
    checkDatabase(),
    checkBlobStorage(),
    checkAuth(),
  ]);

  return {
    database,
    blobStorage,
    auth: authStatus,
    version: packageJson.version,
    timestamp: new Date().toISOString(),
    cached: false,
  };
}

export const statusRouter = createTRPCRouter({
  get: publicProcedure.query(async () => {
    const now = Date.now();
    const cacheAge = now - lastChecked;

    if (cachedStatus && cacheAge < CACHE_TTL_MS) {
      return {
        ...cachedStatus,
        cached: true,
        cacheAge: Math.round(cacheAge / 1000),
      };
    }

    try {
      const freshStatus = await fetchFreshStatus();
      cachedStatus = freshStatus;
      lastChecked = now;
      return freshStatus;
    } catch (error) {
      console.error("Status check error:", error);
      if (cachedStatus) {
        return { ...cachedStatus, cached: true, stale: true };
      }
      throw error;
    }
  }),
});
