"use client";

import { m, fadeIn, useMotionSafeProps } from "@/components/motion";
import Image from "next/image";
import { PhotoView } from "react-photo-view";
import { BackLink } from "@/components/shared/BackLink";
import { useImageLoaded } from "@/components/shared/photo/useImageLoaded";
import { ContactLoader } from "@/components/loader/ContactLoader";
import { ImageFrame } from "./ImageFrame";
import { BLOG_TYPE_LABELS } from "@/lib/constants/blogStatus";

interface ArticleHeroProps {
  title: string;
  description: string;
  date: string;
  wordCount: number;
  readTime: number;
  imageUrl?: string;
  type: "project" | "blog";
}

export const ArticleHero = ({
  title,
  description,
  date,
  wordCount,
  readTime,
  imageUrl,
  type,
}: ArticleHeroProps) => {
  const backMotion = useMotionSafeProps(fadeIn());
  const metaMotion = useMotionSafeProps(fadeIn(0.05));
  const titleMotion = useMotionSafeProps(fadeIn(0.1));
  const descriptionMotion = useMotionSafeProps(fadeIn(0.15));

  return (
    <header className="mb-12 w-full md:mb-16">
      <m.div {...backMotion} className="mb-8">
        <BackLink href="/blogs">Back to Blogs</BackLink>
      </m.div>

      <m.div
        {...metaMotion}
        className="mb-5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-muted-foreground"
      >
        <span>{BLOG_TYPE_LABELS[type]}</span>
        <span aria-hidden="true">·</span>
        <time dateTime={date}>{date}</time>
        <span aria-hidden="true">·</span>
        <span>{wordCount.toLocaleString()} words</span>
        <span aria-hidden="true">·</span>
        <span>{readTime} min read</span>
      </m.div>

      <m.h1
        {...titleMotion}
        className="mb-6 font-serif text-4xl leading-[1.1] tracking-tight text-foreground md:text-5xl lg:text-6xl"
      >
        {title}
      </m.h1>

      <m.p
        {...descriptionMotion}
        className="mb-8 max-w-3xl font-sans text-lg leading-relaxed text-muted-foreground"
      >
        {description}
      </m.p>

      {imageUrl && <ArticleHeroImage src={imageUrl} alt={title} />}
    </header>
  );
};

function ArticleHeroImage({ src, alt }: { src: string; alt: string }) {
  const image = useImageLoaded();

  return (
    <PhotoView src={src}>
      <figure className="cursor-zoom-in">
        <ImageFrame
          frameClassName={
            image.loaded ? "bg-transparent" : "aspect-16/10 max-h-[70vh]"
          }
        >
          {image.loaded ? null : (
            <span className="absolute inset-0 grid place-items-center text-muted-foreground">
              <ContactLoader size="md" />
            </span>
          )}
          <div className="w-full">
            <Image
              {...image.props}
              src={src}
              alt={alt}
              width={0}
              height={0}
              className="img-fade h-auto max-h-[70vh] w-full object-contain"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1200px"
              priority
            />
          </div>
        </ImageFrame>
      </figure>
    </PhotoView>
  );
}
