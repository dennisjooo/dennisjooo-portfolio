import {
  SkeletonBlock,
  SkeletonImage,
  SkeletonText,
} from "@/components/shared/SkeletonBlock";

const BODY_TEXT =
  "text-sm leading-[1.714] sm:text-base sm:leading-[1.75] md:text-lg md:leading-[1.778]";

export default function Loading() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <article
        className="mx-auto w-full max-w-4xl px-6 py-24 md:py-28"
        aria-busy="true"
        aria-label="Loading article"
      >
        <header className="mb-12 w-full md:mb-16">
          <SkeletonText className="mb-8 font-mono text-xs" widths={["w-28"]} />
          <div className="mb-5 flex h-4 items-center gap-2">
            <SkeletonBlock className="h-3 w-16" />
            <SkeletonBlock className="h-3 w-24" />
            <SkeletonBlock className="h-3 w-20" />
            <SkeletonBlock className="h-3 w-20" />
          </div>
          <SkeletonText
            className="mb-6 font-serif text-4xl leading-[1.1] md:text-5xl lg:text-6xl"
            widths={["w-4/5", "w-3/5"]}
          />
          <SkeletonText
            className="mb-8 max-w-3xl font-sans text-lg leading-relaxed"
            widths={["w-full", "w-2/3"]}
          />
          <SkeletonImage className="aspect-16/10 max-h-[70vh] w-full" />
        </header>
        <div className="mb-16 space-y-5">
          <SkeletonText
            className={BODY_TEXT}
            widths={["w-full", "w-full", "w-5/6"]}
          />
          <SkeletonText
            className={BODY_TEXT}
            widths={["w-full", "w-4/5", "w-full", "w-3/4"]}
          />
          <SkeletonText
            className="mt-14 font-serif text-2xl md:text-3xl"
            widths={["w-2/5"]}
          />
          <SkeletonText
            className={BODY_TEXT}
            widths={["w-full", "w-full", "w-2/3"]}
          />
        </div>
      </article>
    </div>
  );
}
