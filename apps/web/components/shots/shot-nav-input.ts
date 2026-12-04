export const SHOT_SWIPE_MIN_DISTANCE = 56;

/** Ignore the click that follows a swipe, including after the next shot mounts. */
export const SHOT_SWIPE_CLICK_GUARD_MS = 500;

let swipeClickGuardUntil = 0;

export const SHOT_SWIPE_MAX_SLOPE = 0.6;

/** Leave the screen edges to the browser's back/forward swipe. */
export const SHOT_SWIPE_EDGE_GUARD = 24;

export function hrefFromKey(
  key: string,
  previousHref: string | null,
  nextHref: string | null,
): string | null {
  if (key === "ArrowLeft") return previousHref;
  if (key === "ArrowRight") return nextHref;
  return null;
}

export function hrefFromSwipe(
  deltaX: number,
  deltaY: number,
  previousHref: string | null,
  nextHref: string | null,
): string | null {
  const absX = Math.abs(deltaX);
  if (absX < SHOT_SWIPE_MIN_DISTANCE) return null;
  if (Math.abs(deltaY) > absX * SHOT_SWIPE_MAX_SLOPE) return null;
  return deltaX < 0 ? nextHref : previousHref;
}

export function isSwipeFromScreenEdge(
  clientX: number,
  viewportWidth: number,
): boolean {
  return (
    clientX < SHOT_SWIPE_EDGE_GUARD ||
    clientX > viewportWidth - SHOT_SWIPE_EDGE_GUARD
  );
}

export function rememberShotSwipe(now = Date.now()) {
  swipeClickGuardUntil = now + SHOT_SWIPE_CLICK_GUARD_MS;
}

export function wasRecentShotSwipe(now = Date.now()) {
  return now < swipeClickGuardUntil;
}
