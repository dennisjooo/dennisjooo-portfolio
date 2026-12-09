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
import {
  FIRST_VISIT_KEY,
  COVER_PREVIEW_ATTR,
  SCROLL_READY_ATTR,
  VISITED_ATTR,
} from "@/lib/constants/loader";
import { pauseScroll } from "@/lib/motion/lenis";
import { prefersReducedMotion } from "@/lib/utils/media";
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
    document.documentElement.setAttribute(SCROLL_READY_ATTR, "true");
    const cover = document.getElementById("__ssr_cover");
    if (document.documentElement.hasAttribute(COVER_PREVIEW_ATTR)) {
      cover?.addEventListener("click", () => cover.classList.add("hidden"), {
        once: true,
      });
    } else {
      document.documentElement.setAttribute(VISITED_ATTR, "true");
      cover?.classList.add("hidden");
    }
    window.dispatchEvent(new Event(SCROLL_EVENTS.contentRevealed));
  }, []);

  useLayoutEffect(() => {
    if (prefersReducedMotion() || pathname !== "/") {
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
    if (!revealed) return pauseScroll();
  }, [revealed]);

  return children;
}
