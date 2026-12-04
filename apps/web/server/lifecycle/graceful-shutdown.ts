import type { Logger } from "@/server/logging/logger";

// /ready and instrumentation load separate module copies, so the flag lives on globalThis.
const globalForShutdown = globalThis as typeof globalThis & {
  shotLogDraining?: boolean;
};

function markDraining(): void {
  globalForShutdown.shotLogDraining = true;
}

export function isDraining(): boolean {
  return globalForShutdown.shotLogDraining === true;
}

export function installGracefulShutdown(input: {
  closeResources: () => Promise<void>;
  timeoutMs: number;
  log: Logger;
}): void {
  let isStarted = false;

  function begin(signal: NodeJS.Signals) {
    if (isStarted) return;
    isStarted = true;
    markDraining();
    input.log.info({ signal, timeoutMs: input.timeoutMs }, "shutdown started");

    const exit = process.exit.bind(process);
    const deadline = setTimeout(() => {
      input.log.error({ timeoutMs: input.timeoutMs }, "shutdown timed out");
      exit(1);
    }, input.timeoutMs);
    deadline.unref();

    // Next's own signal handler stops accepting, waits for in-flight requests, then calls
    // process.exit with no hook in between. Holding that exit is the one point where the
    // last request is done and the Postgres pool can still close cleanly.
    let isExiting = false;
    process.exit = ((code?: number) => {
      if (isExiting) return;
      isExiting = true;
      void input
        .closeResources()
        .then(
          () => input.log.info("shutdown finished"),
          (error: unknown) =>
            input.log.error({ err: error }, "closing resources failed"),
        )
        .finally(() => {
          clearTimeout(deadline);
          exit(code);
        });
    }) as typeof process.exit;
  }

  process.once("SIGTERM", begin);
  process.once("SIGINT", begin);
}
