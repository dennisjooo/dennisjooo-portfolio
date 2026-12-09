import { CERTIFICATION_GRID_CLASS, POST_GRID_CLASS } from "./postCard";
import {
  SkeletonBlock,
  SkeletonImage,
  SkeletonText,
} from "@/components/shared/SkeletonBlock";
import {
  pageHeroCaptionClassName,
  pageHeroTitleClassName,
} from "@/components/shared/layout/pageHeroClasses";
import { BlogsPageShell } from "./BlogsPageShell";

const META_TEXT = "font-mono text-xs";
const BODY_TEXT = "font-sans text-sm leading-relaxed md:text-base";
const CARD_TITLE_TEXT = "font-serif text-2xl leading-tight";

function FeaturedCardSkeleton() {
  return (
    <div
      className="mb-8 flex w-full flex-col gap-4 md:mb-16 md:grid md:grid-cols-12 md:items-center md:gap-10"
      aria-hidden="true"
    >
      <SkeletonImage className="aspect-16/10 w-full md:col-span-7" />
      <div className="flex flex-col gap-2 md:col-span-5 md:gap-4">
        <SkeletonText className={META_TEXT} widths={["w-40"]} />
        <SkeletonText
          className={`${CARD_TITLE_TEXT} md:text-3xl md:leading-[1.1] lg:text-5xl lg:leading-[1.1]`}
          widths={["w-full", "w-3/5"]}
        />
        <SkeletonText className={BODY_TEXT} widths={["w-full", "w-2/3"]} />
      </div>
    </div>
  );
}

function ContentCardSkeleton() {
  return (
    <div aria-hidden="true">
      <SkeletonImage className="aspect-16/10 w-full" />
      <div className="mt-4 flex flex-col gap-2">
        <SkeletonText className={META_TEXT} widths={["w-40"]} />
        <SkeletonText
          className={`${CARD_TITLE_TEXT} md:text-3xl lg:text-2xl`}
          widths={["w-4/5"]}
        />
        <SkeletonText className={BODY_TEXT} widths={["w-full", "w-2/3"]} />
      </div>
    </div>
  );
}

function CertificationCardSkeleton() {
  return (
    <div
      className="flex h-full flex-col gap-3 border-t border-border pt-5"
      aria-hidden="true"
    >
      <div className="flex items-center justify-between gap-4">
        <SkeletonText className={META_TEXT} widths={["w-28"]} />
        <SkeletonText className={META_TEXT} widths={["w-12"]} />
      </div>
      <SkeletonText
        className="font-serif text-xl leading-tight md:text-2xl"
        widths={["w-full", "w-2/3"]}
      />
      <SkeletonText
        className="flex-1 font-sans text-sm leading-relaxed"
        widths={["w-full", "w-full", "w-3/4"]}
      />
      <SkeletonBlock className="size-4" />
    </div>
  );
}

export function CertificationsListSkeleton({ count }: { count: number }) {
  return (
    <div
      className={`grid w-full ${CERTIFICATION_GRID_CLASS}`}
      aria-busy="true"
      aria-label="Loading certifications"
    >
      {Array.from({ length: count }).map((_, i) => (
        <CertificationCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function BlogsPageSkeleton() {
  return (
    <BlogsPageShell>
      <header className="mb-8 w-full min-w-0 md:mb-10" aria-hidden="true">
        <SkeletonText
          className={`mb-4 ${pageHeroTitleClassName}`}
          widths={["w-48 md:w-72"]}
        />
        <SkeletonText
          className={pageHeroCaptionClassName}
          widths={["w-full max-w-xl", "w-1/2 max-w-xs md:hidden"]}
        />
      </header>

      <div
        className="mb-8 flex items-center gap-6 md:gap-10"
        aria-hidden="true"
      >
        <SkeletonText
          className="font-serif text-lg md:text-xl"
          widths={["w-16"]}
        />
        <SkeletonText
          className="font-serif text-lg md:text-xl"
          widths={["w-36"]}
        />
        <SkeletonText
          className="ml-auto hidden font-mono text-sm md:block"
          widths={["w-24"]}
        />
      </div>

      <div
        className="mt-8 min-h-[50vh] w-full"
        aria-busy="true"
        aria-label="Loading blogs"
      >
        <FeaturedCardSkeleton />
        <div className={`grid ${POST_GRID_CLASS}`}>
          {Array.from({ length: 6 }).map((_, i) => (
            <ContentCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </BlogsPageShell>
  );
}
