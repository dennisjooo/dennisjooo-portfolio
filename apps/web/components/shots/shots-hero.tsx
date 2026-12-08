import {
  pageHeroCaptionClassName,
  pageHeroTitleClassName,
} from "@/components/shared/layout/pageHeroClasses";
import { GallerySortSelect } from "@/components/shots/gallery-sort-select";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import type { GallerySortKey, SortDirection } from "@/schemas/shot-sort";

export function ShotsHero({
  sortable = true,
  sort,
  direction,
}: {
  sortable?: boolean;
  sort?: GallerySortKey;
  direction?: SortDirection;
}) {
  return (
    <header className="mb-6 w-full min-w-0 pt-9 md:mb-8 md:pt-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className={pageHeroTitleClassName}>{SHOT_COPY.hero.title}</h1>
        {sortable && sort && direction ? (
          <GallerySortSelect sort={sort} direction={direction} />
        ) : null}
      </div>
      <p className={pageHeroCaptionClassName}>{SHOT_COPY.hero.caption}</p>
    </header>
  );
}
