"use client";

import Link from "next/link";
import { m, useMotionSafeProps, viewportSettings } from "@/components/motion";
import { cn } from "@/lib/utils";
import { TileImage, TileMeta } from "./ContentCard";
import type { PostCard } from "./postCard";

export const FeaturedCard = ({
  post,
  priority = false,
  wide = false,
}: {
  post: PostCard;
  priority?: boolean;
  wide?: boolean;
}) => {
  const { title, description, imageUrl, slug } = post;
  const heroMotion = useMotionSafeProps({
    initial: { opacity: 0 },
    whileInView: { opacity: 1 },
    viewport: viewportSettings.once,
    transition: { duration: 0.32, ease: [0.16, 1, 0.3, 1] },
  });

  return (
    <Link
      href={`/blogs/${slug}`}
      className="group flex w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent focus-visible:outline-solid"
    >
      <m.div
        {...heroMotion}
        className={cn(
          "flex w-full flex-col gap-4",
          wide && "md:grid md:grid-cols-12 md:items-center md:gap-10",
        )}
      >
        <TileImage
          imageUrl={imageUrl}
          title={title}
          priority={priority}
          className={cn(
            "aspect-16/10",
            wide
              ? "md:col-span-7 md:aspect-16/10"
              : "lg:aspect-auto lg:min-h-[340px] lg:flex-1",
          )}
          sizes="(max-width: 768px) 100vw, 58vw"
        />

        <div
          className={cn(
            "flex flex-col gap-2 md:gap-3",
            wide && "md:col-span-5 md:gap-4",
          )}
        >
          <TileMeta post={post} />
          <h3
            className={cn(
              "font-serif text-2xl leading-tight tracking-tight text-foreground transition-colors duration-200 group-hover:text-muted-foreground md:text-3xl md:leading-[1.1]",
              wide && "lg:text-5xl lg:leading-[1.1]",
            )}
          >
            {title}
          </h3>
          <p className="line-clamp-2 font-sans text-sm leading-relaxed text-muted-foreground md:text-base">
            {description}
          </p>
        </div>
      </m.div>
    </Link>
  );
};
