"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  type ReactNode,
  type TouchEvent as ReactTouchEvent,
} from "react";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import {
  hrefFromKey,
  hrefFromSwipe,
  isSwipeFromScreenEdge,
  rememberShotSwipe,
  wasRecentShotSwipe,
} from "@/components/shots/shot-nav-input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function isTypingTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

function NavButton({
  href,
  label,
  children,
}: {
  href: string | null;
  label: string;
  children: ReactNode;
}) {
  if (!href) {
    return (
      <Button variant="outline" size="icon" aria-label={label} disabled>
        {children}
      </Button>
    );
  }
  return (
    <Button asChild variant="outline" size="icon">
      <Link href={href} aria-label={label} title={label} scroll={false}>
        {children}
      </Link>
    </Button>
  );
}

function goToShot(router: ReturnType<typeof useRouter>, href: string | null) {
  if (!href) return false;
  router.push(href, { scroll: false });
  return true;
}

/** Previous and next in the gallery order. Left and right arrow keys do the same. */
export function ShotNav({
  previousHref,
  nextHref,
  className,
}: {
  previousHref: string | null;
  nextHref: string | null;
  className?: string;
}) {
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || isTypingTarget(event.target)) return;
      // Arrow keys belong to the photo viewer while it is open.
      if (document.querySelector(".PhotoView-Portal")) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
      }
      const href = hrefFromKey(event.key, previousHref, nextHref);
      if (!href) return;
      event.preventDefault();
      goToShot(router, href);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previousHref, nextHref, router]);

  return (
    <nav
      className={cn("flex shrink-0 gap-2", className)}
      aria-label={SHOT_COPY.shotNavLabel}
    >
      <NavButton href={previousHref} label={SHOT_COPY.previousShot}>
        <ChevronLeft aria-hidden />
      </NavButton>
      <NavButton href={nextHref} label={SHOT_COPY.nextShot}>
        <ChevronRight aria-hidden />
      </NavButton>
    </nav>
  );
}

/** Horizontal swipe on the photo, so a phone can change shots without the arrows. */
export function ShotSwipeArea({
  previousHref,
  nextHref,
  children,
  className,
}: {
  previousHref: string | null;
  nextHref: string | null;
  children: ReactNode;
  className?: string;
}) {
  const router = useRouter();
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const ignoreClickRef = useRef(false);

  const onTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) {
      startRef.current = null;
      return;
    }
    const touch = event.touches.item(0);
    if (!touch) return;
    if (isSwipeFromScreenEdge(touch.clientX, window.innerWidth)) {
      startRef.current = null;
      return;
    }
    startRef.current = { x: touch.clientX, y: touch.clientY };
    ignoreClickRef.current = false;
  };

  const onTouchEnd = (event: ReactTouchEvent<HTMLDivElement>) => {
    const start = startRef.current;
    startRef.current = null;
    if (!start || event.touches.length > 0) return;
    const touch = event.changedTouches.item(0);
    if (!touch) return;
    const href = hrefFromSwipe(
      touch.clientX - start.x,
      touch.clientY - start.y,
      previousHref,
      nextHref,
    );
    if (!goToShot(router, href)) return;
    rememberShotSwipe();
    ignoreClickRef.current = true;
  };

  return (
    <div
      className={cn("touch-pan-y", className)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onTouchCancel={() => {
        startRef.current = null;
      }}
      onClickCapture={(event) => {
        if (!ignoreClickRef.current && !wasRecentShotSwipe()) return;
        ignoreClickRef.current = false;
        event.preventDefault();
        event.stopPropagation();
        event.nativeEvent.stopImmediatePropagation();
      }}
    >
      {children}
    </div>
  );
}
