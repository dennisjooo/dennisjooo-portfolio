import { BackLink } from "@/components/shared/BackLink";
import { SHOT_COPY } from "@/components/shots/shot-copy";

// Its height is part of --shot-frame-h, so the page and its skeleton must both use it.
// On mobile it stays put with the photo, and only when there is a story to scroll.
export function ShotBackLink() {
  return (
    <div className="top-(--site-header-h) z-1 mb-4 flex h-8 items-center lg:col-span-full max-lg:[article:has(#shot-story)_&]:sticky">
      <BackLink href="/shots">{SHOT_COPY.backToGallery}</BackLink>
    </div>
  );
}
