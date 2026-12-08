import { cn } from "@/lib/utils";
import { sectionInnerClasses } from "@/components/shared/layout/SectionShell";
import { Camera } from "lucide-react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import type { SearchParams } from "nuqs/server";
import { GalleryFeed } from "@/components/shots/gallery-feed";
import { loadGallerySearchParams } from "@/components/shots/gallery-search-params";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { ShotsHero } from "@/components/shots/shots-hero";
import { getEnv } from "@/config/env";
import { SITE_URL } from "@/lib/constants/site";
import type { ShotPublicDto } from "@/schemas/shot-dto";
import { getActiveShots, sortActiveShots } from "@/server/shot/active-shots";

export const metadata: Metadata = { alternates: { canonical: "/shots" } };

function shotsGalleryJsonLd(items: ShotPublicDto[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: SHOT_COPY.hero.title,
    description: SHOT_COPY.hero.caption,
    url: `${SITE_URL}/shots`,
    numberOfItems: items.length,
    associatedMedia: items.map((shot) => ({
      "@type": "ImageObject",
      contentUrl: shot.imageUrl,
      thumbnailUrl: shot.thumbUrl,
      name: shot.title,
      caption: shot.title,
      ...(shot.place
        ? {
            contentLocation: {
              "@type": "Place",
              name: shot.place,
            },
          }
        : {}),
      dateCreated: shot.takenAt,
      url: `${SITE_URL}/shots/${shot.id}`,
    })),
  };
}

export default async function ShotsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { sort, direction } = await loadGallerySearchParams(searchParams);
  const { items: all } = await getActiveShots();
  const shots = sortActiveShots(all, { key: sort, direction });
  const firstPage = { items: shots, nextCursor: null };
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <>
      <script
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(shotsGalleryJsonLd(shots)),
        }}
      />
      <div
        className={cn(
          sectionInnerClasses,
          "flex min-w-0 flex-col gap-2 py-8 md:py-12",
        )}
      >
        <ShotsHero
          sortable={firstPage.items.length > 0}
          sort={sort}
          direction={direction}
        />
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
            imageOrigin={getEnv().R2_PUBLIC_ORIGIN}
          />
        )}
      </div>
    </>
  );
}
