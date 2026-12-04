import {
  pageHeroCaptionClassName,
  pageHeroEyebrowClassName,
  pageHeroTitleClassName,
} from "@/components/shared/layout/pageHeroClasses";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { cn } from "@/lib/utils";

export function ShotsHero() {
  return (
    <header className="mb-6 w-full min-w-0 pt-4 md:mb-8 md:pt-8">
      <div className={pageHeroEyebrowClassName}>
        <p>{SHOT_COPY.hero.eyebrow}</p>
      </div>
      <h1 className={cn("mb-4", pageHeroTitleClassName)}>
        {SHOT_COPY.hero.title}
      </h1>
      <p className={pageHeroCaptionClassName}>{SHOT_COPY.hero.caption}</p>
    </header>
  );
}
