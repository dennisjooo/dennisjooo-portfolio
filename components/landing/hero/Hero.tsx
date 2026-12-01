import { SITE_LOCATION, SITE_NAME, SITE_TAGLINE } from "@/lib/constants/site";
import {
  FocusReticle,
  ScaffoldMark,
  TypeGuides,
  ViewfinderFrame,
} from "@/components/shared/layout/ScaffoldMark";

const Hero: React.FC = () => {
  const [first, ...rest] = SITE_NAME.split(" ");

  return (
    <section
      id="home"
      className="relative flex min-h-dvh w-full flex-col justify-center bg-background"
    >
      <div
        id="home-hero-foreground"
        className="mx-auto w-full max-w-7xl px-6 pb-16 pt-28 md:pb-24 md:pt-32"
      >
        <ViewfinderFrame
          size="md"
          className="hero-settle border-x border-border/55"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/3 hidden w-px bg-border/35 md:block"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-2/3 hidden w-px bg-border/35 md:block"
          />

          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/3 top-0 z-20 hidden h-2 w-px bg-foreground/40 md:block"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-2/3 top-0 z-20 hidden h-2 w-px bg-foreground/40 md:block"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/3 z-20 hidden h-2 w-px bg-foreground/40 md:block"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-2/3 z-20 hidden h-2 w-px bg-foreground/40 md:block"
          />

          <h1 className="max-w-none font-serif text-[clamp(3.75rem,13vw,11rem)] font-normal leading-[1.04] tracking-[-0.035em] text-foreground [overflow-wrap:break-word]">
            <span className="relative block border-y border-border/70 px-4 py-1 sm:px-6 md:px-8">
              <TypeGuides />
              <span className="relative z-10 block">{first}</span>
            </span>

            <span className="relative block border-b border-border/70 px-4 py-1 sm:px-6 md:px-8">
              <ScaffoldMark className="absolute -top-[5px] left-1/3 z-20 hidden -translate-x-1/2 md:block" />
              <FocusReticle className="absolute -top-3 left-1/2 z-20 hidden -translate-x-1/2 md:block" />
              <ScaffoldMark className="absolute -top-[5px] left-2/3 z-20 hidden -translate-x-1/2 md:block" />
              <TypeGuides />
              <span className="relative z-10 block">{rest.join(" ")}</span>
            </span>
          </h1>
        </ViewfinderFrame>

        <div className="hero-settle hero-settle-delay mt-6 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 md:mt-8">
          <p className="font-sans text-sm text-muted-foreground md:text-base">
            {SITE_TAGLINE}
          </p>
          <p className="font-mono text-xs text-muted-foreground md:text-sm">
            {SITE_LOCATION}
          </p>
        </div>
      </div>
    </section>
  );
};

export default Hero;
