"use client";

import { ReactNode, useEffect } from "react";
import { loadGsapWithScrollTrigger } from "@/lib/motion/gsapBootstrap";
import { setLenis } from "@/lib/motion/lenis";
import { canUseSmoothScroll, SCROLL_EVENTS } from "@/lib/utils/scrollHelpers";
import { whenIdle } from "@/lib/utils/whenIdle";

export const SmoothScroll = ({ children }: { children: ReactNode }) => {
  useEffect(() => {
    if (!canUseSmoothScroll()) return;

    let disposed = false;
    let dispose: (() => void) | undefined;

    const init = async () => {
      const [{ default: Lenis }, { gsap, ScrollTrigger }] = await Promise.all([
        import("lenis"),
        loadGsapWithScrollTrigger(),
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

      setLenis(lenis);
      window.dispatchEvent(new Event(SCROLL_EVENTS.lenisReady));
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      dispose = () => {
        gsap.ticker.remove(raf);
        lenis.destroy();
        setLenis(undefined);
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
