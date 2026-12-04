"use client";

import { useEffect, useState } from "react";
import { isProgrammaticScroll } from "@/lib/utils/scrollHelpers";

const SCROLL_THRESHOLD = 20;
const SCROLL_DIRECTION_THRESHOLD = 10;

const supportsNavbarAutoHide = (pathname: string): boolean =>
  pathname === "/" || /^\/(blogs|shots)(\/|$)/.test(pathname);

export function useNavbarScrollState({
  pathname,
  isMenuOpen,
  prefersReducedMotion,
}: {
  pathname: string;
  isMenuOpen: boolean;
  prefersReducedMotion: boolean;
}) {
  const [state, setState] = useState({
    scrolled: false,
    isNavbarVisible: true,
  });

  useEffect(() => {
    let rafId: number | null = null;
    let scrollY = 0;
    let prevScrollY = 0;
    let isNavbarVisible = true;

    const updateState = () => {
      const heroSection = document.getElementById("home");
      const isHeroSection = heroSection
        ? scrollY < heroSection.offsetTop + heroSection.offsetHeight
        : false;

      const canAutoHide =
        supportsNavbarAutoHide(pathname) &&
        !isHeroSection &&
        scrollY >= SCROLL_THRESHOLD &&
        !isMenuOpen &&
        !prefersReducedMotion;

      if (!canAutoHide) {
        isNavbarVisible = true;
      } else {
        const delta = scrollY - prevScrollY;
        if (delta > SCROLL_DIRECTION_THRESHOLD) {
          isNavbarVisible = false;
        } else if (
          delta < -SCROLL_DIRECTION_THRESHOLD &&
          !isProgrammaticScroll()
        ) {
          isNavbarVisible = true;
        }
      }

      prevScrollY = scrollY;

      setState({
        scrolled: scrollY > SCROLL_THRESHOLD,
        isNavbarVisible,
      });
      rafId = null;
    };

    const handleScroll = () => {
      scrollY = window.scrollY;
      if (rafId === null) {
        rafId = requestAnimationFrame(updateState);
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [isMenuOpen, pathname, prefersReducedMotion]);

  return state;
}
