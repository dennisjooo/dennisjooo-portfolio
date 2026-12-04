export function ShotCaptionSkeleton() {
  return (
    <div className="relative z-10 mt-[calc(var(--shot-frame-h)*-1)] flex min-h-(--shot-frame-h) flex-col justify-end lg:mt-0 lg:contents lg:min-h-0">
      <div className="bg-gradient-to-t from-background from-[calc(100%-2.5rem)] via-background/80 via-[calc(100%-1.25rem)] to-background/0 pt-10 lg:contents lg:bg-none lg:pt-0">
        <div className="flex justify-between gap-4 bg-background lg:contents">
          <div className="flex flex-col gap-2 lg:row-start-1">
            <div className="h-6 w-44 animate-pulse bg-muted motion-reduce:animate-none" />
            <div className="h-4 w-56 animate-pulse bg-muted motion-reduce:animate-none" />
            <div className="h-3 w-28 animate-pulse bg-muted motion-reduce:animate-none" />
          </div>
          <div className="flex gap-2 lg:row-start-3 lg:justify-self-end lg:pt-4">
            <div className="size-8 animate-pulse rounded-none bg-muted motion-reduce:animate-none" />
            <div className="size-8 animate-pulse rounded-none bg-muted motion-reduce:animate-none" />
          </div>
        </div>
      </div>
    </div>
  );
}
