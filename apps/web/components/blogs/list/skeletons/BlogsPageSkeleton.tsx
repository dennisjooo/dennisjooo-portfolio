import { SkeletonBlock } from "./SkeletonBlock";
import { BlogsListSkeleton } from "./BlogsListSkeleton";

export function BlogsPageSkeleton() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <section
        id="projects-and-certifications"
        className="flex flex-col py-8 md:py-12"
      >
        <div className="container mx-auto max-w-7xl px-6 pt-24 md:pt-20">
          <header className="mb-8 w-full md:mb-10" aria-hidden="true">
            <div className="mb-4 flex items-start justify-between">
              <SkeletonBlock className="h-4 w-44" />
              <SkeletonBlock className="hidden h-4 w-24 md:block" />
            </div>
            <SkeletonBlock className="mb-4 h-[60px] w-48 md:h-24 md:w-72" />
            <SkeletonBlock className="h-[26px] w-full max-w-xl md:h-7" />
            <SkeletonBlock className="mt-1 h-[26px] w-4/5 max-w-md md:h-7" />
          </header>

          <div
            className="mb-8 flex items-center gap-6 border-b border-border pb-4 md:gap-10"
            aria-hidden="true"
          >
            <div className="flex items-baseline gap-2">
              <SkeletonBlock className="h-3 w-6" />
              <SkeletonBlock className="h-7 w-16" />
            </div>
            <div className="flex items-baseline gap-2">
              <SkeletonBlock className="h-3 w-6" />
              <SkeletonBlock className="h-7 w-36" />
            </div>
          </div>

          <div className="mt-8 min-h-[50vh] w-full">
            <BlogsListSkeleton />
          </div>
        </div>
      </section>
    </div>
  );
}
