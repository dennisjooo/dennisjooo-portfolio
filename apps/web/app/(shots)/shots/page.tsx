import type { Metadata } from "next";
import { Suspense } from "react";
import type { SearchParams } from "nuqs/server";
import { EmptyState } from "@/components/shared/list/EmptyState";
import { GalleryFeed } from "@/components/shots/gallery-feed";
import { GallerySortRail } from "@/components/shots/gallery-sort-select";
import { loadGallerySearchParams } from "@/components/shots/gallery-search-params";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { ShotsHero } from "@/components/shots/shots-hero";
import { IMAGE_REMOTE_PATTERNS } from "@/config/image-hosts";
import { getShotsCaller } from "@/server/trpc/server-caller";

export const metadata: Metadata = { alternates: { canonical: "/shots" } };

export default async function ShotsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { sort, direction } = await loadGallerySearchParams(searchParams);
  const caller = await getShotsCaller();
  const firstPage = await caller.list({ sort, direction });

  return (
    <div className="mx-auto flex max-w-5xl min-w-0 flex-col gap-2 px-4 py-8">
      <Suspense>
        <GallerySortRail />
      </Suspense>
      <ShotsHero />
      {firstPage.items.length === 0 ? (
        <EmptyState message={SHOT_COPY.emptyGallery} />
      ) : (
        <GalleryFeed
          firstPage={firstPage}
          sort={sort}
          direction={direction}
          imagePatterns={IMAGE_REMOTE_PATTERNS}
        />
      )}
    </div>
  );
}
