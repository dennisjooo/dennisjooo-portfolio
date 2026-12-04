import { BackLink } from "@/components/shared/BackLink";
import { EmptyState } from "@/components/shared/list/EmptyState";
import { SHOT_COPY } from "@/components/shots/shot-copy";

export default function ShotNotFound() {
  return (
    <div className="flex flex-col items-center px-4 py-8">
      <EmptyState message={SHOT_COPY.notFound} />
      <BackLink href="/shots">{SHOT_COPY.backToGallery}</BackLink>
    </div>
  );
}
