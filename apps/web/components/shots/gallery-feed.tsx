"use client";

import Link from "next/link";
import { splitIntoColumns } from "@/components/shots/gallery-columns";
import { shotHref } from "@/components/shots/gallery-search-params";
import { imageFrameFromUrl } from "@/components/shots/image-frame";
import { ShotImage } from "@/components/shots/shot-image";
import { cn } from "@/lib/utils";
import type { ShotPublicDto } from "@/schemas/shot-dto";
import type { GallerySortKey, SortDirection } from "@/schemas/shot-sort";

const PRIORITY_COUNT = 3;

// One layout per breakpoint. Only the visible one loads images, because hidden lazy
// images never intersect the viewport.
const LAYOUTS = [
  { columns: 1, className: "flex sm:hidden" },
  { columns: 2, className: "hidden sm:flex lg:hidden" },
  { columns: 3, className: "hidden lg:flex" },
];

function relativeHeight(shot: ShotPublicDto): number {
  const frame = imageFrameFromUrl(shot.thumbUrl);
  return frame ? frame.height / frame.width : 1;
}

function GalleryCell({
  shot,
  href,
  imageOrigin,
  priority,
}: {
  shot: ShotPublicDto;
  href: string;
  priority: boolean;
  imageOrigin: string;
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
          imageOrigin={imageOrigin}
          priority={priority}
        />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-2.5 pt-8 pb-2 opacity-0 transition-opacity duration-150 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
          <span className="line-clamp-2 font-serif text-xs leading-tight tracking-tight text-white">
            {shot.title}
          </span>
        </span>
      </Link>
    </li>
  );
}

export function GalleryFeed({
  shots,
  sort,
  direction,
  imageOrigin,
}: {
  shots: ShotPublicDto[];
  sort: GallerySortKey;
  direction: SortDirection;
  imageOrigin: string;
}) {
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
                    imageOrigin={imageOrigin}
                    priority={priorityIds.has(shot.id)}
                  />
                ))}
              </ul>
            ),
          )}
        </div>
      ))}
    </>
  );
}
