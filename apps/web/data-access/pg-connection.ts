import { Pool, type QueryResultRow } from "pg";
import { getEnv } from "@/config/env";
import { READY_CHECK_TIMEOUT_MS } from "@/config/limits";
import { ensureShotSchema } from "@/data-access/schema";

const globalForPg = globalThis as typeof globalThis & {
  shotLogPg?: Pool;
  shotLogPgReady?: Promise<void>;
};

function getPool(): Pool {
  globalForPg.shotLogPg ??= new Pool({
    connectionString: pgConnectionString(getEnv().DATABASE_URL),
    max: 10,
  });
  return globalForPg.shotLogPg;
}

// Neon URLs ship sslmode=require. node-postgres currently treats that as
// verify-full and warns; pin the current behavior until pg v9.
function pgConnectionString(url: string): string {
  return url.replace(
    /([?&]sslmode=)(require|prefer|verify-ca)(?=&|$)/i,
    "$1verify-full",
  );
}

async function connectDb(): Promise<void> {
  globalForPg.shotLogPgReady ??= ensureShotSchema(getPool());
  try {
    await globalForPg.shotLogPgReady;
  } catch (error) {
    globalForPg.shotLogPgReady = undefined;
    throw error;
  }
}

export async function query<Row extends QueryResultRow>(
  text: string,
  params?: unknown[],
) {
  await connectDb();
  return getPool().query<Row>(text, params);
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
  const ping = query("SELECT 1")
    .then(() => true)
    .catch(() => false);
  try {
    return await Promise.race([ping, timeout]);
  } finally {
    clearTimeout(timer);
  }
}
