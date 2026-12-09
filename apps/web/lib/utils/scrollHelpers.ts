import { SCROLL_READY_ATTR } from "@/lib/constants/loader";
import { loadGsapWithScrollTrigger } from "@/lib/motion/gsapBootstrap";
import { getLenis } from "@/lib/motion/lenis";
import { isBelowMd, prefersReducedMotion } from "@/lib/utils/media";

const PENDING_SECTION_KEY = "portfolio-pending-section";
export const SCROLL_EVENTS = {
  animationsReady: "portfolio:scroll-animations-ready",
  lenisReady: "portfolio:lenis-ready",
  contentRevealed: "portfolio:content-revealed",
} as const;
const INSTANT_SCROLL_LOCK_MS = 400;
const NAVBAR_OFFSET = 60;

let scrollAnimationsReady = false;
let programmaticScrollUntil = 0;

function beginProgrammaticScroll(): void {
  programmaticScrollUntil = performance.now() + INSTANT_SCROLL_LOCK_MS;
}

export function isProgrammaticScroll(): boolean {
  return performance.now() < programmaticScrollUntil;
}

export function setScrollAnimationsReady(ready: boolean): void {
  scrollAnimationsReady = ready;
  if (ready) window.dispatchEvent(new Event(SCROLL_EVENTS.animationsReady));
}

export function canUseSmoothScroll(): boolean {
  return !(isBelowMd() || "ontouchstart" in window || prefersReducedMotion());
}

export function isScrollAnimationsReady(): boolean {
  return scrollAnimationsReady;
}

function setPendingSectionScroll(sectionId: string): void {
  sessionStorage.setItem(PENDING_SECTION_KEY, sectionId);
}

function getPendingSectionScroll(): string | null {
  return sessionStorage.getItem(PENDING_SECTION_KEY);
}

export function clearPendingSectionScroll(): void {
  sessionStorage.removeItem(PENDING_SECTION_KEY);
}

function hashSection(): string {
  return window.location.hash.substring(1);
}

export function isSectionNavigationPending(): boolean {
  const hash = hashSection();
  return (hash !== "" && hash !== "home") || getPendingSectionScroll() !== null;
}

export function resolveSectionScrollTarget(): string {
  return hashSection() || getPendingSectionScroll() || "";
}

function jumpTo(top: number): void {
  beginProgrammaticScroll();
  const lenis = getLenis();
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(top, { immediate: true });
  } else window.scrollTo({ top, behavior: "instant" });
}

export function scrollToCentered(element: HTMLElement): void {
  const rect = element.getBoundingClientRect();
  jumpTo(
    rect.top +
      window.scrollY -
      window.innerHeight / 2 +
      rect.height / 2 +
      NAVBAR_OFFSET,
  );
}

export function scrollToTop(): void {
  beginProgrammaticScroll();
  window.scrollTo(0, 0);
  // Without this, Lenis keeps its old target and scrolls back.
  getLenis()?.scrollTo(0, { immediate: true, force: true });
}

async function refreshScrollTrigger(): Promise<void> {
  try {
    const { ScrollTrigger } = await loadGsapWithScrollTrigger();
    ScrollTrigger.refresh();
  } catch (error) {
    console.error("Failed to refresh scroll triggers:", error);
  }
}

export function scrollToTopWithRefresh(): void {
  scrollToTop();
  requestAnimationFrame(() => {
    void refreshScrollTrigger();
  });
}

function getSectionScrollTop(el: HTMLElement): number {
  const target = (el.closest(".pin-spacer") as HTMLElement) ?? el;
  return target.getBoundingClientRect().top + window.scrollY;
}

/**
 * GSAP pin-spacers break scrollIntoView on pinned elements; scroll to the spacer instead.
 * Sections align to the viewport top so the sticky hero is fully covered by home-content.
 */
export function scrollToSection(sectionId: string): void {
  const el = document.getElementById(sectionId);
  if (el) jumpTo(getSectionScrollTop(el));
}

export function goToSection(
  sectionId: string,
  pathname: string,
  router: { push: (href: string, options?: { scroll?: boolean }) => void },
): void {
  const url = sectionId === "home" ? "/" : `/#${sectionId}`;
  if (pathname === "/") {
    if (sectionId === "home") scrollToTop();
    else scrollToSection(sectionId);
    window.history.replaceState(null, "", url);
    return;
  }
  setPendingSectionScroll(sectionId);
  router.push(url, { scroll: false });
}

function waitForWindowEvent(
  eventName: string,
  timeoutMs: number,
): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, timeoutMs);
    window.addEventListener(
      eventName,
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true },
    );
  });
}

async function waitForContentRevealed(timeoutMs = 3000): Promise<void> {
  if (document.documentElement.hasAttribute(SCROLL_READY_ATTR)) return;
  await waitForWindowEvent(SCROLL_EVENTS.contentRevealed, timeoutMs);
}

async function waitForLenis(timeoutMs = 3000): Promise<void> {
  if (getLenis() || !canUseSmoothScroll()) return;
  await waitForWindowEvent(SCROLL_EVENTS.lenisReady, timeoutMs);
}

async function waitForScrollAnimations(timeoutMs = 4000): Promise<void> {
  if (scrollAnimationsReady) return;
  await waitForWindowEvent(SCROLL_EVENTS.animationsReady, timeoutMs);
}

function isSectionAligned(sectionId: string): boolean {
  const el = document.getElementById(sectionId);
  if (!el) return false;

  const rect = el.getBoundingClientRect();
  return Math.abs(rect.top) <= 8 && rect.bottom > 0;
}

export async function scrollToSectionWhenReady(
  sectionId: string,
): Promise<void> {
  await waitForContentRevealed();
  await Promise.all([waitForLenis(), waitForScrollAnimations()]);

  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });

  const maxAttempts = 6;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    await refreshScrollTrigger();

    if (!document.getElementById(sectionId)) {
      await new Promise((resolve) => setTimeout(resolve, 100 * (attempt + 1)));
      continue;
    }

    scrollToSection(sectionId);

    await new Promise((resolve) => setTimeout(resolve, 80 + attempt * 50));

    if (isSectionAligned(sectionId)) return;
  }
}
