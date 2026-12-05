import type Lenis from "lenis";

let instance: Lenis | undefined;
let pauses = 0;

export function getLenis(): Lenis | undefined {
  return instance;
}

export function setLenis(lenis: Lenis | undefined): void {
  instance = lenis;
  if (pauses > 0) lenis?.stop();
}

/** Holds smooth scrolling until the returned release is called, even if Lenis starts later. */
export function pauseScroll(): () => void {
  pauses += 1;
  instance?.stop();
  return () => {
    pauses -= 1;
    if (pauses === 0) instance?.start();
  };
}
