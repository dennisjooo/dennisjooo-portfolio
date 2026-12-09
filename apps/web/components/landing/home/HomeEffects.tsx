"use client";

import { useEffect, useLayoutEffect } from "react";
import { loadGsapWithScrollTrigger } from "@/lib/motion/gsapBootstrap";
import {
  clearPendingSectionScroll,
  resolveSectionScrollTarget,
  scrollToSection,
  scrollToSectionWhenReady,
  scrollToTop,
} from "@/lib/utils/scrollHelpers";
import { isBelowMd, prefersReducedMotion } from "@/lib/utils/media";
import { whenIdle } from "@/lib/utils/whenIdle";

export function HomeEffects() {
  useLayoutEffect(() => {
    const sectionId = resolveSectionScrollTarget();
    const isHashNav = sectionId !== "" && sectionId !== "home";

    if (!isHashNav) {
      if (sectionId === "home") scrollToTop();
      clearPendingSectionScroll();
      return;
    }

    scrollToSection(sectionId);
    void scrollToSectionWhenReady(sectionId).then(() => {
      setTimeout(clearPendingSectionScroll, 150);
    });
  }, []);

  useEffect(() => {
    const heroElement = document.getElementById("home-hero-foreground");
    const contentElement = document.getElementById("home-content");
    if (!heroElement || !contentElement) return;

    if (isBelowMd() || prefersReducedMotion()) return;

    let disposed = false;
    let dispose: (() => void) | undefined;
    const initAnimations = async () => {
      const { gsap } = await loadGsapWithScrollTrigger();
      if (disposed) return;

      const tween = gsap.to(heroElement, {
        scale: 0.98,
        opacity: 0.88,
        ease: "none",
        scrollTrigger: {
          trigger: contentElement,
          start: "top 100%",
          end: "top 0%",
          scrub: true,
        },
      });

      dispose = () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    };

    const cancel = whenIdle(() => void initAnimations(), {
      deadlineMs: 2000,
      fallbackMs: 1000,
    });
    return () => {
      disposed = true;
      cancel();
      dispose?.();
    };
  }, []);

  return null;
}
