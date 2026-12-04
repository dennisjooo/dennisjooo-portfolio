import { Pool } from "pg";
import { getEnv } from "@/config/env";
import { READY_CHECK_TIMEOUT_MS } from "@/config/limits";

const globalForPg = globalThis as typeof globalThis & {
  shotLogPg?: Pool;
  shotLogPgReady?: Promise<void>;
};

export const SHOT_SCHEMA = "shot_log";

export function rel(table: string): string {
  return `${SHOT_SCHEMA}.${table}`;
}

export function getPool(): Pool {
  globalForPg.shotLogPg ??= new Pool({
    connectionString: getEnv().DATABASE_URL,
    max: 10,
  });
  return globalForPg.shotLogPg;
}

export async function connectDb(): Promise<void> {
  globalForPg.shotLogPgReady ??= openDb();
  try {
    await globalForPg.shotLogPgReady;
  } catch (error) {
    globalForPg.shotLogPgReady = undefined;
    throw error;
  }
}

async function openDb(): Promise<void> {
  await getPool().query("SELECT 1");
  const { ensureShotSchema } = await import("@/data-access/schema");
  await ensureShotSchema();
}

export async function disconnectDb(): Promise<void> {
  const pool = globalForPg.shotLogPg;
  globalForPg.shotLogPg = undefined;
  globalForPg.shotLogPgReady = undefined;
  if (pool) await pool.end();
}

export async function isDbReachable(): Promise<boolean> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<false>((resolve) => {
    timer = setTimeout(() => resolve(false), READY_CHECK_TIMEOUT_MS);
  });
  const ping = connectDb()
    .then(() => true)
    .catch(() => false);
  try {
    return await Promise.race([ping, timeout]);
  } finally {
    clearTimeout(timer);
  }
}
