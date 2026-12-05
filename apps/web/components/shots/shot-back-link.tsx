import { BackLink } from "@/components/shared/BackLink";
import { SHOT_COPY } from "@/components/shots/shot-copy";

// Its height is part of --shot-frame-h, so the page and its skeleton must both use it.
export function ShotBackLink() {
  return (
    <div className="mb-4 flex h-8 items-center lg:col-span-full">
      <BackLink href="/shots">{SHOT_COPY.backToGallery}</BackLink>
    </div>
  );
}
