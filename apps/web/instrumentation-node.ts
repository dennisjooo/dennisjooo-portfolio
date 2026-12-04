import { getEnv } from "@/config/env";
import { SHUTDOWN_TIMEOUT_MS } from "@/config/limits";
import { disconnectDb } from "@/data-access/pg-connection";
import {
  installGracefulShutdown,
  markDraining,
} from "@/server/lifecycle/graceful-shutdown";
import { logger } from "@/server/logging/logger";

try {
  getEnv();
} catch (error) {
  // A throw here only fails each request with a 500; exiting makes bad config a boot failure.
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

installGracefulShutdown({
  closeResources: disconnectDb,
  timeoutMs: SHUTDOWN_TIMEOUT_MS,
  log: logger,
  onDrainStart: markDraining,
});
