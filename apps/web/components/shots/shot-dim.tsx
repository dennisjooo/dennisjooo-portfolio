"use client";

import { useEffect, useRef } from "react";

/** Darkens the sticky photo as the caption and story scroll over it. */
export function ShotDim() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const frame = { id: 0 };
    const apply = () => {
      frame.id = 0;
      const max = Math.max(1, window.innerHeight * 0.75);
      const t = Math.min(1, window.scrollY / max);
      const dim = motion.matches ? (t > 0.05 ? 1 : 0) : t;
      el.style.opacity = (dim * 0.78).toFixed(3);
      el.closest("article")?.style.setProperty("--shot-dim", dim.toFixed(3));
    };
    const onScroll = () => {
      if (frame.id) return;
      frame.id = window.requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    motion.addEventListener("change", apply);
    return () => {
      window.removeEventListener("scroll", onScroll);
      motion.removeEventListener("change", apply);
      if (frame.id) window.cancelAnimationFrame(frame.id);
      el.closest("article")?.style.removeProperty("--shot-dim");
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 bg-background opacity-0 lg:hidden dark:bg-black"
    />
  );
}
