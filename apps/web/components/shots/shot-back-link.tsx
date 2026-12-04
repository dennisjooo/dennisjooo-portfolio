import { BackLink } from "@/components/shared/BackLink";
import { SHOT_COPY } from "@/components/shots/shot-copy";

// Its height is part of --shot-frame-h, so the page and its skeleton must both use it.
export function ShotBackLink() {
  return (
    <div className="mx-auto flex h-8 w-full max-w-[45rem] items-center px-4 lg:max-w-[90rem] lg:px-8">
      <BackLink href="/shots">{SHOT_COPY.backToGallery}</BackLink>
    </div>
  );
}
