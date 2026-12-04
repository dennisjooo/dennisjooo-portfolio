import {
  SHOT_CAPTION_SCRIM_CLASS,
  SHOT_CAPTION_SHEET_CLASS,
} from "@/components/shots/shot-frame-classes";
import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { SearchParams } from "nuqs/server";
import { ShotBackLink } from "@/components/shots/shot-back-link";
import { formatShotDate } from "@/components/shots/format-shot-date";
import {
  loadGallerySearchParams,
  shotHref,
} from "@/components/shots/gallery-search-params";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { ShotLayout } from "@/components/shots/shot-layout";
import { ShotNav } from "@/components/shots/shot-nav";
import { isAllowListedImageUrl } from "@/config/image-hosts";
import { SITE_NAME } from "@/lib/constants/site";
import { cn } from "@/lib/utils";
import { ShotIdSchema } from "@/schemas/shot";
import { getShotsCaller, isNotFoundError } from "@/server/trpc/server-caller";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const id = ShotIdSchema.safeParse((await params).id);
  if (!id.success) return {};
  const caller = await getShotsCaller();
  let shot;
  try {
    shot = await caller.byId({ id: id.data });
  } catch (error) {
    if (isNotFoundError(error)) return {};
    throw error;
  }
  const url = `/shots/${shot.id}`;
  const description = [shot.place, formatShotDate(shot.takenAt)]
    .filter(Boolean)
    .join(", ");
  return {
    title: `${shot.title} | ${SITE_NAME}`,
    description,
    alternates: { canonical: url },
    openGraph: { url, title: shot.title, description, images: [shot.imageUrl] },
    twitter: {
      card: "summary_large_image",
      title: shot.title,
      description,
      images: [shot.imageUrl],
    },
  };
}

export default async function ShotPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const id = ShotIdSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const view = await loadGallerySearchParams(searchParams);

  const caller = await getShotsCaller();
  let shot;
  let neighbors;
  try {
    [shot, neighbors] = await Promise.all([
      caller.byId({ id: id.data }),
      caller.neighbors({ id: id.data, ...view }),
    ]);
  } catch (error) {
    if (isNotFoundError(error)) notFound();
    throw error;
  }

  const previousHref =
    neighbors.previous && shotHref(neighbors.previous.id, view);
  const nextHref = neighbors.next && shotHref(neighbors.next.id, view);

  return (
    <>
      <ShotBackLink />
      <ShotLayout
        key={shot.id}
        src={shot.imageUrl}
        sizes="(min-width: 1024px) 70vw, (max-width: 720px) 100vw, 720px"
        unoptimized={!isAllowListedImageUrl(shot.imageUrl)}
        previousHref={previousHref}
        nextHref={nextHref}
      >
        <div
          className={cn(
            SHOT_CAPTION_SHEET_CLASS,
            "shot-caption pointer-events-none lg:pointer-events-auto lg:contents",
          )}
        >
          <div className={cn("pointer-events-auto", SHOT_CAPTION_SCRIM_CLASS)}>
            <div className="bg-background lg:contents">
              <div className="flex items-start justify-between gap-4 lg:contents">
                <div className="min-w-0 lg:row-start-1">
                  <h1 className="font-serif text-xl leading-tight tracking-tight break-words">
                    {shot.title}
                  </h1>
                  {shot.place ? (
                    <p className="font-mono text-xs break-words text-muted-foreground">
                      {shot.place}
                    </p>
                  ) : null}
                  <p className="font-mono text-xs text-muted-foreground">
                    <time dateTime={shot.takenAt}>
                      {formatShotDate(shot.takenAt)}
                    </time>
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {SHOT_COPY.columns.createDate}{" "}
                    <time dateTime={shot.createDate}>
                      {formatShotDate(shot.createDate)}
                    </time>
                  </p>
                </div>
                <ShotNav
                  className="lg:row-start-3 lg:justify-self-end lg:pt-4"
                  previousHref={previousHref}
                  nextHref={nextHref}
                />
              </div>
              {shot.notes ? (
                <a
                  href="#shot-story"
                  aria-label={SHOT_COPY.readStory}
                  className="mx-auto flex min-h-11 min-w-11 cursor-pointer items-center justify-center text-muted-foreground hover:text-foreground active:translate-y-px lg:hidden"
                >
                  <ChevronDown aria-hidden className="size-5" />
                </a>
              ) : null}
            </div>
          </div>
        </div>
        {shot.notes ? (
          <div className="shot-caption relative z-10 bg-background lg:contents">
            <p
              id="shot-story"
              // Focusable so the keyboard can scroll the story on wide screens.
              tabIndex={0}
              className="max-w-prose pt-6 pb-8 text-sm leading-relaxed break-words whitespace-pre-line lg:row-start-2 lg:mt-2 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:pr-3 lg:pb-0 lg:text-[0.8125rem]"
            >
              {shot.notes}
            </p>
          </div>
        ) : null}
      </ShotLayout>
    </>
  );
}
