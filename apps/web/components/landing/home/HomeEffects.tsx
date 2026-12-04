"use client";

import { useEffect } from "react";
import {
  clearPendingSectionScroll,
  resolveSectionScrollTarget,
  scrollToSectionWhenReady,
  scrollToTop,
} from "@/lib/utils/scrollHelpers";
import { whenIdle } from "@/lib/utils/whenIdle";

function setHomeVisibility(isVisible: boolean) {
  const visibility = isVisible ? "visible" : "hidden";
  const hero = document.getElementById("home-hero");
  const content = document.getElementById("home-content");

  if (hero) hero.style.visibility = visibility;
  if (content) content.style.visibility = visibility;
}

export function HomeEffects() {
  useEffect(() => {
    const sectionId = resolveSectionScrollTarget();
    const isHashNav = sectionId !== "" && sectionId !== "home";

    if (!isHashNav) {
      if (sectionId === "home") scrollToTop(true);
      clearPendingSectionScroll();
      setHomeVisibility(true);
      return;
    }

    setHomeVisibility(false);

    void (async () => {
      await scrollToSectionWhenReady(sectionId);
      setHomeVisibility(true);

      setTimeout(() => {
        clearPendingSectionScroll();
        window.history.replaceState({}, "", window.location.pathname);
      }, 150);
    })();
  }, []);

  useEffect(() => {
    const heroElement =
      document.getElementById("home-hero-foreground") ??
      document.getElementById("home-hero");
    const contentElement = document.getElementById("home-content");
    if (!heroElement || !contentElement) return;

    const isMobile = window.innerWidth < 768;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (isMobile || prefersReducedMotion) return;

    let disposed = false;
    let dispose: (() => void) | undefined;
    const initAnimations = async () => {
      const { gsap } = await import("@/lib/motion/gsapBootstrap").then((m) =>
        m.loadGsapWithScrollTrigger(),
      );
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
