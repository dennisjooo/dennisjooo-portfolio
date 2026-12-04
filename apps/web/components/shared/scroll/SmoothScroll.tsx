"use client";

import { ReactNode, useEffect } from "react";
import {
  canUseSmoothScroll,
  disableScrollRestoration,
  SCROLL_EVENTS,
} from "@/lib/utils/scrollHelpers";
import { whenIdle } from "@/lib/utils/whenIdle";

export const SmoothScroll = ({ children }: { children: ReactNode }) => {
  useEffect(() => {
    disableScrollRestoration();
    if (!canUseSmoothScroll()) return;

    let disposed = false;
    let dispose: (() => void) | undefined;

    const init = async () => {
      const [{ default: Lenis }, { gsap, ScrollTrigger }] = await Promise.all([
        import("lenis"),
        import("@/lib/motion/gsapBootstrap").then((m) =>
          m.loadGsapWithScrollTrigger(),
        ),
      ]);
      if (disposed) return;

      const lenis = new Lenis({
        duration: 0.9,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
      });
      const raf = (time: number) => lenis.raf(time * 1000);

      window.portfolioLenis = lenis;
      window.dispatchEvent(new Event(SCROLL_EVENTS.lenisReady));
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      dispose = () => {
        gsap.ticker.remove(raf);
        lenis.destroy();
        delete window.portfolioLenis;
      };
    };

    const cancel = whenIdle(() => void init(), {
      deadlineMs: 3000,
      fallbackMs: 1500,
    });

    return () => {
      disposed = true;
      cancel();
      dispose?.();
    };
  }, []);

  return <>{children}</>;
};
