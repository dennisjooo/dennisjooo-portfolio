import { Suspense } from "react";
import {
  pageHeroCaptionClassName,
  pageHeroEyebrowClassName,
  pageHeroTitleClassName,
} from "@/components/shared/layout/pageHeroClasses";
import { GallerySortSelect } from "@/components/shots/gallery-sort-select";
import { SHOT_COPY } from "@/components/shots/shot-copy";

export function ShotsHero({ sortable = true }: { sortable?: boolean }) {
  return (
    <header className="mb-6 w-full min-w-0 pt-9 md:mb-8 md:pt-5">
      <div className={pageHeroEyebrowClassName}>
        <p>{SHOT_COPY.hero.eyebrow}</p>
      </div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className={pageHeroTitleClassName}>{SHOT_COPY.hero.title}</h1>
        {sortable ? (
          <Suspense>
            <GallerySortSelect />
          </Suspense>
        ) : null}
      </div>
      <p className={pageHeroCaptionClassName}>{SHOT_COPY.hero.caption}</p>
    </header>
  );
}
