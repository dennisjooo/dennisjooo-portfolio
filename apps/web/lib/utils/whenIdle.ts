export function whenIdle(
  task: () => void,
  { deadlineMs, fallbackMs }: { deadlineMs: number; fallbackMs: number },
): () => void {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(task, { timeout: deadlineMs });
    return () => window.cancelIdleCallback(id);
  }
  // Safari has no requestIdleCallback.
  const timer = setTimeout(task, fallbackMs);
  return () => clearTimeout(timer);
}
