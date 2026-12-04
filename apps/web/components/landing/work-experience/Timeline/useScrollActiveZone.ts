"use client";

import { RefObject, useEffect, useState } from "react";

/** Matches the `top-32` at which the company header sticks. */
const ACTIVATION_OFFSET_PX = 128;

export function useScrollActiveZone(
  ref: RefObject<HTMLElement | null>,
): boolean {
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const check = () => {
      const rect = element.getBoundingClientRect();
      setIsActive(
        rect.top <= ACTIVATION_OFFSET_PX && rect.bottom > ACTIVATION_OFFSET_PX,
      );
    };

    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check, { passive: true });

    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [ref]);

  return isActive;
}
