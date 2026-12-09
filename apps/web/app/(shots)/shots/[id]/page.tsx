import {
  SHOT_CAPTION_SCRIM_CLASS,
  SHOT_CAPTION_SHEET_CLASS,
} from "@/components/shots/shot-frame-classes";
import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { SearchParams } from "nuqs/server";
import { formatShotDate } from "@/components/shots/format-shot-date";
import {
  loadGallerySearchParams,
  shotHref,
} from "@/components/shots/gallery-search-params";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { ShotLayout } from "@/components/shots/shot-layout";
import { ShotNav } from "@/components/shots/shot-nav";
import { getEnv } from "@/config/env";
import { SITE_NAME } from "@/lib/constants/site";
import { isUrlOnOrigin } from "@/lib/storage/urls";
import { cn } from "@/lib/utils";
import { getActiveShots, sortActiveShots } from "@/server/shot/active-shots";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const shot = (await getActiveShots()).find((item) => item.id === id);
  if (!shot) return {};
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
  const { id } = await params;
  const view = await loadGallerySearchParams(searchParams);
  const shots = sortActiveShots(await getActiveShots(), {
    key: view.sort,
    direction: view.direction,
  });
  const index = shots.findIndex((item) => item.id === id);
  const shot = shots[index];
  if (!shot) notFound();

  const previous = shots[index - 1];
  const next = shots[index + 1];
  const previousHref = previous ? shotHref(previous.id, view) : null;
  const nextHref = next ? shotHref(next.id, view) : null;

  return (
    <ShotLayout
      key={shot.id}
      src={shot.imageUrl}
      sizes="(min-width: 1024px) 70vw, (max-width: 720px) 100vw, 720px"
      unoptimized={!isUrlOnOrigin(shot.imageUrl, getEnv().R2_PUBLIC_ORIGIN)}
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
  );
}
