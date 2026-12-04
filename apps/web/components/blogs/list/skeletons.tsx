import { SkeletonBlock } from "@/components/shared/SkeletonBlock";
import { BlogsPageShell } from "./BlogsPageShell";

function FeaturedCardSkeleton() {
  return (
    <div
      className="mb-8 flex w-full flex-col gap-4 md:mb-16 md:grid md:grid-cols-12 md:items-center md:gap-10"
      aria-hidden="true"
    >
      <SkeletonBlock className="aspect-16/10 w-full rounded-none! bg-muted md:col-span-7" />
      <div className="flex flex-col gap-2 md:col-span-5 md:gap-4">
        <SkeletonBlock className="h-3 w-40" />
        <SkeletonBlock className="h-10 w-full md:h-12" />
        <SkeletonBlock className="h-10 w-3/5 md:h-12" />
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="hidden h-4 w-28 md:block" />
      </div>
    </div>
  );
}

function ContentCardSkeleton() {
  return (
    <div aria-hidden="true">
      <SkeletonBlock className="aspect-16/10 w-full rounded-none! bg-muted" />
      <div className="mt-4 flex flex-col gap-2">
        <SkeletonBlock className="h-3 w-40" />
        <SkeletonBlock className="h-8 w-4/5" />
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-4 w-2/3" />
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
      <div className="flex items-center justify-between">
        <SkeletonBlock className="h-3 w-28" />
        <SkeletonBlock className="h-3 w-12" />
      </div>
      <SkeletonBlock className="h-7 w-full md:h-8" />
      <SkeletonBlock className="h-4 w-full" />
      <SkeletonBlock className="h-4 w-3/4" />
      <SkeletonBlock className="h-4 w-4" />
    </div>
  );
}

export function CertificationsListSkeleton({ count }: { count: number }) {
  return (
    <div
      className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 md:gap-8 lg:grid-cols-3"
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

      <div
        className="mt-8 min-h-[50vh] w-full"
        aria-busy="true"
        aria-label="Loading blogs"
      >
        <FeaturedCardSkeleton />
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <ContentCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </BlogsPageShell>
  );
}
