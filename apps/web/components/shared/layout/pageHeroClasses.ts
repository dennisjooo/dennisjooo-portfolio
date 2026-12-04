import { cn } from "@/lib/utils";

export const pageHeroEyebrowClassName =
  "mb-4 flex items-start justify-between font-mono text-xs text-muted-foreground md:text-sm";

export const pageHeroTitleClassName = cn(
  "min-w-0 max-w-none break-normal font-serif text-(length:--text-display) leading-[1.1] tracking-tight text-foreground text-wrap md:text-8xl",
);

export const pageHeroCaptionClassName =
  "font-sans text-base leading-relaxed text-muted-foreground md:text-lg";
