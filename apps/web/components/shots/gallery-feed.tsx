"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import type { RemotePattern } from "next/dist/shared/lib/image-config";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { splitIntoColumns } from "@/components/shots/gallery-columns";
import { shotHref } from "@/components/shots/gallery-search-params";
import { imageFrameFromUrl } from "@/components/shots/image-frame";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { ShotImage } from "@/components/shots/shot-image";
import { useTRPC, useTRPCClient } from "@/lib/trpc/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ShotPublicDto, ShotPublicPage } from "@/schemas/shot-dto";
import type { GallerySortKey, SortDirection } from "@/schemas/shot-sort";

// Start the next page this far before the last row scrolls into view.
const PREFETCH_MARGIN = "2400px 0px";

// The first shots sit above the fold in every layout, so they load eagerly instead of lazily.
const PRIORITY_COUNT = 3;

// One layout per breakpoint. Only the visible one loads images, because hidden lazy
// images never intersect the viewport.
const LAYOUTS = [
  { columns: 1, className: "flex sm:hidden" },
  { columns: 2, className: "hidden sm:flex lg:hidden" },
  { columns: 3, className: "hidden lg:flex" },
];

// Height per unit of width. A URL without w and h counts as square.
function relativeHeight(shot: ShotPublicDto): number {
  const frame = imageFrameFromUrl(shot.thumbUrl);
  return frame ? frame.height / frame.width : 1;
}

function GalleryCell({
  shot,
  href,
  imagePatterns,
  priority,
}: {
  shot: ShotPublicDto;
  href: string;
  priority: boolean;
  imagePatterns: readonly RemotePattern[];
}) {
  return (
    <li>
      <Link
        href={href}
        className="group relative block overflow-hidden rounded-md bg-muted [&_img]:transition-transform [&_img]:duration-150 [&_img]:ease-out hover:[&_img]:opacity-90 focus-visible:[&_img]:opacity-90 motion-reduce:[&_img]:transition-none"
      >
        <ShotImage
          src={shot.thumbUrl}
          alt={shot.title}
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
          imagePatterns={imagePatterns}
          priority={priority}
          natural
        />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-2.5 pt-8 pb-2 opacity-0 transition-opacity duration-150 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none [@media(hover:none)]:opacity-100">
          <span className="line-clamp-2 font-serif text-xs leading-tight tracking-tight text-white">
            {shot.title}
          </span>
        </span>
      </Link>
    </li>
  );
}

export function GalleryFeed({
  firstPage,
  sort,
  direction,
  imagePatterns,
}: {
  firstPage: ShotPublicPage;
  sort: GallerySortKey;
  direction: SortDirection;
  imagePatterns: readonly RemotePattern[];
}) {
  const trpc = useTRPC();
  const client = useTRPCClient();
  // Not trpc's infiniteQueryOptions: it overwrites the input's own `direction` with
  // forward/backward and sends a null first cursor, so ascending sorts came back descending or 400.
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useInfiniteQuery({
    queryKey: trpc.shots.list.queryKey({ sort, direction }),
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) =>
      client.shots.list.query({
        sort,
        direction,
        ...(pageParam ? { cursor: pageParam } : {}),
      }),
    initialData: { pages: [firstPage], pageParams: [null] },
    getNextPageParam: (page) => page.nextCursor,
  });

  const sentinel = useRef<HTMLDivElement>(null);
  const canLoadMore =
    hasNextPage && !isFetchingNextPage && !isFetchNextPageError;

  useEffect(() => {
    const node = sentinel.current;
    if (!node || !canLoadMore) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void fetchNextPage();
      },
      { rootMargin: PREFETCH_MARGIN },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [canLoadMore, fetchNextPage]);

  // A shot edited between page loads can move past the cursor and come back.
  const seen = new Set<string>();
  const shots = data.pages
    .flatMap((page) => page.items)
    .filter((shot) => !seen.has(shot.id) && seen.add(shot.id));
  const priorityIds = new Set(shots.slice(0, PRIORITY_COUNT).map((s) => s.id));

  return (
    <>
      {LAYOUTS.map((layout) => (
        <div key={layout.columns} className={cn("gap-2", layout.className)}>
          {splitIntoColumns(shots, layout.columns, relativeHeight).map(
            (column, index) => (
              <ul key={index} className="flex min-w-0 flex-1 flex-col gap-2">
                {column.map((shot) => (
                  <GalleryCell
                    key={shot.id}
                    shot={shot}
                    href={shotHref(shot.id, { sort, direction })}
                    imagePatterns={imagePatterns}
                    priority={priorityIds.has(shot.id)}
                  />
                ))}
              </ul>
            ),
          )}
        </div>
      ))}
      <div ref={sentinel} className="flex min-h-11 items-center justify-center">
        {isFetchingNextPage && (
          <p role="status" className="font-mono text-sm text-muted-foreground">
            {SHOT_COPY.loading}
          </p>
        )}
        {isFetchNextPageError && (
          <div role="alert" className="flex items-center gap-3">
            <p className="font-mono text-sm text-muted-foreground">
              {SHOT_COPY.galleryMoreFailed}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => void fetchNextPage()}
            >
              {SHOT_COPY.retry}
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
