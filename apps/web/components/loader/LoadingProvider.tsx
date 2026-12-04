"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { dismissSSRCover } from "./dismissSSRCover";
import { FIRST_VISIT_KEY } from "@/lib/constants/loader";
import {
  isScrollAnimationsReady,
  SCROLL_EVENTS,
} from "@/lib/utils/scrollHelpers";

const INITIAL_MIN_MS = 1200;
const ANIMATIONS_WAIT_MS = 4000;

function getHasVisited() {
  try {
    return sessionStorage.getItem(FIRST_VISIT_KEY) === "true";
  } catch {
    return false;
  }
}

function rememberVisit() {
  try {
    sessionStorage.setItem(FIRST_VISIT_KEY, "true");
  } catch {
    // Storage can be blocked; the loader then plays again next time.
  }
}

export function LoadingProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [revealed, setRevealed] = useState(false);
  const didRevealRef = useRef(false);

  const revealContent = useCallback(() => {
    rememberVisit();
    if (didRevealRef.current) return;
    didRevealRef.current = true;

    setRevealed(true);
    document.documentElement.setAttribute("data-scroll-ready", "true");
    dismissSSRCover();
    window.dispatchEvent(new Event(SCROLL_EVENTS.contentRevealed));
  }, []);

  useLayoutEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion || pathname !== "/") {
      revealContent();
      return;
    }

    let minElapsed = getHasVisited();
    let animationsReady = isScrollAnimationsReady();

    const tryReveal = () => {
      if (minElapsed && animationsReady) revealContent();
    };

    const onAnimationsReady = () => {
      animationsReady = true;
      tryReveal();
    };

    window.addEventListener(SCROLL_EVENTS.animationsReady, onAnimationsReady, {
      once: true,
    });
    const minimum = setTimeout(
      () => {
        minElapsed = true;
        tryReveal();
      },
      minElapsed ? 0 : INITIAL_MIN_MS,
    );
    const fallback = setTimeout(revealContent, ANIMATIONS_WAIT_MS);
    tryReveal();

    return () => {
      window.removeEventListener(
        SCROLL_EVENTS.animationsReady,
        onAnimationsReady,
      );
      clearTimeout(minimum);
      clearTimeout(fallback);
    };
  }, [pathname, revealContent]);

  // The SSR critical CSS blocks native scrolling until reveal; Lenis needs telling.
  useEffect(() => {
    if (revealed) return;
    const pause = () => window.portfolioLenis?.stop();

    pause();
    window.addEventListener(SCROLL_EVENTS.lenisReady, pause);
    return () => {
      window.removeEventListener(SCROLL_EVENTS.lenisReady, pause);
      window.portfolioLenis?.start();
    };
  }, [revealed]);

  return <div data-content-ready={revealed ? "true" : "false"}>{children}</div>;
}
