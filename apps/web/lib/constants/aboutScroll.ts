const ABOUT_SCROLL_MOBILE_PER_SECTION = 600;
const ABOUT_SCROLL_DESKTOP_PER_TRANSITION = 400;

export function aboutMobileScrollDistance(sectionCount: number): number {
  return ABOUT_SCROLL_MOBILE_PER_SECTION * sectionCount;
}

export function aboutDesktopScrollDistance(sectionCount: number): number {
  return ABOUT_SCROLL_DESKTOP_PER_TRANSITION * Math.max(sectionCount - 1, 1);
}
