import { SkeletonBlock } from "@/components/blogs/list/skeletons/SkeletonBlock";

export default function Loading() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <article
        className="mx-auto w-full max-w-4xl px-6 py-24 md:py-28"
        aria-busy="true"
        aria-label="Loading article"
      >
        <div className="mb-8">
          <SkeletonBlock className="h-4 w-28" />
        </div>
        <div className="mb-6 flex flex-wrap items-center gap-3 md:gap-4">
          <SkeletonBlock className="h-3 w-16" />
          <SkeletonBlock className="h-1 w-1 rounded-full" />
          <SkeletonBlock className="h-3 w-24" />
          <SkeletonBlock className="h-1 w-1 rounded-full" />
          <SkeletonBlock className="h-3 w-20" />
          <SkeletonBlock className="h-1 w-1 rounded-full" />
          <SkeletonBlock className="h-3 w-20" />
        </div>
        <div className="mb-6 space-y-3">
          <SkeletonBlock className="h-10 w-4/5 md:h-12 lg:h-14" />
          <SkeletonBlock className="h-10 w-3/5 md:h-12 lg:h-14" />
        </div>
        <div className="mb-10 max-w-3xl space-y-2">
          <SkeletonBlock className="h-5 w-full" />
          <SkeletonBlock className="h-5 w-2/3" />
        </div>
        <SkeletonBlock className="mb-12 aspect-[16/10] max-h-[70vh] w-full !rounded-none border border-border bg-muted md:mb-16" />
        <div className="space-y-6">
          <div className="space-y-2">
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-5/6" />
          </div>
          <div className="space-y-2">
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-4/5" />
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-3/4" />
          </div>
          <SkeletonBlock className="mt-8 h-8 w-2/5" />
          <div className="space-y-2">
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-2/3" />
          </div>
        </div>
      </article>
    </div>
  );
}
