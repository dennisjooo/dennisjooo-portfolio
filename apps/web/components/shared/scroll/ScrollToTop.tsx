"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  isSectionNavigationPending,
  scrollToTopWithRefresh,
} from "@/lib/utils/scrollHelpers";

export const ScrollToTop = () => {
  const pathname = usePathname();
  const previous = useRef<string | null>(null);

  useEffect(() => {
    const isFirstLoad = previous.current === null;
    const changed = previous.current !== pathname;
    previous.current = pathname;
    if (!changed) return;

    const reset = () => {
      if (isSectionNavigationPending()) return;
      if (isFirstLoad) window.scrollTo(0, 0);
      else scrollToTopWithRefresh();
    };

    reset();
    // Again once the new page has laid out.
    const timer = setTimeout(reset, 100);
    return () => clearTimeout(timer);
  }, [pathname]);

  return null;
};
