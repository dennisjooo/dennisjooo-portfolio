"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { m, useFadeUpInView } from "@/components/motion";
import { cn } from "@/lib/utils";
import { ViewfinderFrame } from "@/components/shared/layout/ScaffoldMark";
import { getBlogTypeLabel } from "@/lib/utils/projectFormatting";

interface ContentCardProps {
  title: string;
  description: string;
  date: string;
  imageUrl?: string;
  slug: string;
  index: number;
  displayIndex?: number;
  type?: "project" | "blog";
  readTime?: string;
}

interface TileImageProps {
  imageUrl?: string;
  title: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

export function TileImage({
  imageUrl,
  title,
  sizes,
  priority,
  className,
}: TileImageProps) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true);
  }, []);

  return (
    <ViewfinderFrame
      className={cn("w-full min-w-0 rounded-sm bg-muted", className)}
    >
      <div className="relative h-full min-h-full w-full overflow-hidden rounded-sm bg-muted">
        {imageUrl ? (
          <Image
            ref={imgRef}
            src={imageUrl}
            alt={title}
            fill
            priority={priority}
            loading={priority ? undefined : "lazy"}
            onLoad={() => setLoaded(true)}
            className={cn(
              "object-cover transition-opacity duration-500 ease-out",
              loaded ? "opacity-100" : "opacity-0",
            )}
            sizes={sizes}
          />
        ) : (
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-muted">
            <span
              aria-hidden
              className="font-serif text-[10rem] leading-none text-foreground/10 transition-transform duration-500 select-none group-hover:scale-110"
            >
              {title.charAt(0)}
            </span>
          </div>
        )}
      </div>
    </ViewfinderFrame>
  );
}

export function TileMeta({
  parts,
  className,
}: {
  parts: (string | undefined)[];
  className?: string;
}) {
  return (
    <p className={cn("font-mono text-xs text-muted-foreground", className)}>
      {parts.filter(Boolean).join(", ")}
    </p>
  );
}

export const ContentCard = ({
  title,
  description,
  date,
  imageUrl,
  slug,
  type,
  readTime,
}: ContentCardProps) => {
  return (
    <Link
      href={`/blogs/${slug}`}
      className="group block h-full w-full cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent focus-visible:outline-solid"
    >
      <div>
        <TileImage
          imageUrl={imageUrl}
          title={title}
          className="aspect-16/10"
          sizes="(max-width: 768px) 100vw, 50vw"
        />

        <div className="mt-4 flex flex-col gap-2">
          <TileMeta parts={[type && getBlogTypeLabel(type), date, readTime]} />
          <h3 className="font-serif text-2xl leading-tight tracking-tight text-foreground transition-colors duration-200 group-hover:text-accent md:text-3xl lg:text-2xl">
            {title}
          </h3>
          <p className="line-clamp-2 font-sans text-sm leading-relaxed text-muted-foreground md:text-base">
            {description}
          </p>
        </div>
      </div>
    </Link>
  );
};

export const CompactCard = ({
  title,
  description,
  date,
  imageUrl,
  slug,
  index,
  displayIndex,
  type,
}: ContentCardProps) => {
  const { motionProps } = useFadeUpInView({ index, y: 20 });

  return (
    <Link
      href={`/blogs/${slug}`}
      className="group block w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent focus-visible:outline-solid lg:flex"
    >
      <m.div {...motionProps} className="flex w-full gap-4 md:gap-5">
        <TileImage
          imageUrl={imageUrl}
          title={title}
          className="aspect-16/10 w-32 shrink-0 self-start rounded-sm md:w-40 lg:w-[46%]"
          sizes="176px"
        />

        <div className="flex min-w-0 flex-col justify-center gap-2">
          <TileMeta
            parts={[
              displayIndex !== undefined
                ? String(displayIndex).padStart(2, "0")
                : undefined,
              type && getBlogTypeLabel(type),
              date,
            ]}
            className="tracking-wider"
          />
          <h3 className="line-clamp-3 font-serif text-xl leading-tight tracking-tight text-foreground transition-colors duration-200 group-hover:text-accent md:text-2xl lg:text-3xl">
            {title}
          </h3>
          <p className="line-clamp-2 font-sans text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
      </m.div>
    </Link>
  );
};
