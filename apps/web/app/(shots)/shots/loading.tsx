import { sectionInnerClasses } from "@/components/shared/layout/SectionShell";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { ShotsHero } from "@/components/shots/shots-hero";
import { cn } from "@/lib/utils";

const COLUMNS = [
  ["4/5", "3/2", "1/1"],
  ["3/2", "2/3", "4/3"],
  ["1/1", "4/5", "3/2"],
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
        className="flex max-h-dvh items-start gap-2 overflow-hidden"
      >
        <p className="sr-only">{SHOT_COPY.loading}</p>
        {COLUMNS.map((ratios, column) => (
          <ul
            key={column}
            className={cn(
              "flex min-w-0 flex-1 flex-col gap-2",
              column === 1 && "hidden sm:flex",
              column === 2 && "hidden lg:flex",
            )}
          >
            {ratios.map((aspectRatio) => (
              <li
                key={aspectRatio}
                className="w-full animate-pulse rounded-md bg-muted motion-reduce:animate-none"
                style={{ aspectRatio }}
              />
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
