import { sql } from "drizzle-orm";
import { auth } from "@clerk/nextjs/server";
import packageJson from "@/package.json";
import { STATUS_CACHE_TTL_MS } from "@/lib/constants/cache";
import { db } from "@/lib/db";
import { pingR2 } from "@/lib/storage/r2";
import { createTRPCRouter, protectedProcedure } from "../init";

interface ServiceStatus {
  status: "operational" | "down";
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
}

let cachedStatus: StatusResponse | null = null;
let lastChecked = 0;

async function checkDatabase(): Promise<ServiceStatus> {
  const start = Date.now();
  try {
    await db.execute(sql`SELECT 1`);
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
  try {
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
  get: protectedProcedure.query(async () => {
    const now = Date.now();
    const cacheAge = now - lastChecked;

    if (cachedStatus && cacheAge < STATUS_CACHE_TTL_MS) {
      return { ...cachedStatus, cached: true };
    }

    cachedStatus = await fetchFreshStatus();
    lastChecked = now;
    return cachedStatus;
  }),
});
