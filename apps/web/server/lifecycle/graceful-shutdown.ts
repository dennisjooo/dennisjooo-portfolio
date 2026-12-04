import type { Logger } from "@/server/logging/logger";

// /ready and instrumentation load separate module copies, so the flag lives on globalThis.
const globalForShutdown = globalThis as typeof globalThis & {
  shotLogDraining?: boolean;
};

export function markDraining(): void {
  globalForShutdown.shotLogDraining = true;
}

export function isDraining(): boolean {
  return globalForShutdown.shotLogDraining === true;
}

export type ShutdownTarget = {
  once(
    event: NodeJS.Signals,
    listener: (signal: NodeJS.Signals) => void,
  ): unknown;
  exit: (code?: number) => void;
};

export function installGracefulShutdown(input: {
  closeResources: () => Promise<void>;
  timeoutMs: number;
  log: Logger;
  onDrainStart: () => void;
  target?: ShutdownTarget;
}): void {
  const target = input.target ?? process;
  let isStarted = false;

  function begin(signal: NodeJS.Signals) {
    if (isStarted) return;
    isStarted = true;
    input.onDrainStart();
    input.log.info({ signal, timeoutMs: input.timeoutMs }, "shutdown started");

    const exit = target.exit.bind(target);
    const deadline = setTimeout(() => {
      input.log.error({ timeoutMs: input.timeoutMs }, "shutdown timed out");
      exit(1);
    }, input.timeoutMs);
    deadline.unref();

    // Next's own signal handler stops accepting, waits for in-flight requests, then calls
    // process.exit with no hook in between. Holding that exit is the one point where the
    // last request is done and the Mongo pool can still close cleanly.
    let isExiting = false;
    target.exit = (code) => {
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
    };
  }

  target.once("SIGTERM", begin);
  target.once("SIGINT", begin);
}
