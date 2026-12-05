import { cn } from "@/lib/utils";
import { sectionInnerClasses } from "@/components/shared/layout/SectionShell";
import { Camera } from "lucide-react";
import type { Metadata } from "next";
import type { SearchParams } from "nuqs/server";
import { GalleryFeed } from "@/components/shots/gallery-feed";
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
    <div
      className={cn(
        sectionInnerClasses,
        "flex min-w-0 flex-col gap-2 py-8 md:py-12",
      )}
    >
      <ShotsHero sortable={firstPage.items.length > 0} />
      {firstPage.items.length === 0 ? (
        <div className="flex aspect-3/2 w-full max-w-md flex-col justify-end gap-2 border border-border p-6">
          <Camera
            aria-hidden
            className="mb-auto size-6 text-muted-foreground"
          />
          <h2 className="font-serif text-2xl tracking-tight">
            {SHOT_COPY.emptyGallery.title}
          </h2>
          <p className="font-sans text-sm text-muted-foreground">
            {SHOT_COPY.emptyGallery.body}
          </p>
        </div>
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
