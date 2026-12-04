import { sectionInnerClasses } from "@/components/shared/layout/SectionShell";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { ShotsHero } from "@/components/shots/shots-hero";
import { cn } from "@/lib/utils";

const COLUMNS = [
  [5, 3, 4],
  [3, 6, 3],
  [6, 2, 4],
];

export default function GalleryLoading() {
  return (
    <div
      className={cn(
        sectionInnerClasses,
        "flex min-w-0 flex-col gap-2 py-8 md:py-12",
      )}
    >
      <ShotsHero />
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className="flex h-[60dvh] gap-2 overflow-hidden"
      >
        <p className="sr-only">{SHOT_COPY.loading}</p>
        {COLUMNS.map((grows, column) => (
          <ul
            key={column}
            className={cn(
              "flex min-h-0 flex-1 flex-col gap-2",
              column === 1 && "hidden sm:flex",
              column === 2 && "hidden lg:flex",
            )}
          >
            {grows.map((grow, index) => (
              <li
                key={index}
                className="min-h-0 animate-pulse rounded-md bg-muted motion-reduce:animate-none"
                style={{ flexGrow: grow }}
              />
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
