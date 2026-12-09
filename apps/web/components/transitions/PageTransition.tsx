"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AnimatePresence, m, useReducedMotion } from "@/components/motion";

const CROSSFADE = { duration: 0.2, ease: [0.16, 1, 0.3, 1] as const };
const INSTANT = { duration: 0 };

type PageTransitionProps = {
  children: ReactNode;
};

export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence mode="sync" initial={false}>
      <m.div
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={prefersReducedMotion ? INSTANT : CROSSFADE}
      >
        {children}
      </m.div>
    </AnimatePresence>
  );
}
