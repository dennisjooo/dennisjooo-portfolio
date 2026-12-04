"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  m,
  useReducedMotion,
} from "@/components/motion";

const CROSSFADE = { duration: 0.22, ease: [0.4, 0, 0.2, 1] as const };

type PageTransitionProps = {
  children: ReactNode;
};

export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <LayoutGroup>{children}</LayoutGroup>;
  }

  return (
    <LayoutGroup>
      <AnimatePresence mode="sync" initial={false}>
        <m.div
          key={pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={CROSSFADE}
        >
          {children}
        </m.div>
      </AnimatePresence>
    </LayoutGroup>
  );
}
