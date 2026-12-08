# Design: Dennis Jonathan Portfolio

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System

- Genre: editorial
- Shape of the first page: Peel stack (sticky hero, content slides over)
- Theme: brand (vibe: "cool ink on paper")
- Axes: light/roman-serif/neutral · posture: restrained

## Tokens

`apps/web/app/styles/tokens.css` is the source of truth. Tailwind utilities keep the existing names (`bg-background`, `text-foreground`). Hallmark roles map onto them:

```css
:root {
  --color-paper: oklch(98.2% 0 0);
  --color-paper-2: oklch(94.5% 0 0);
  --color-paper-3: oklch(90% 0 0);
  --color-ink: oklch(0% 0 0);
  --color-ink-2: oklch(32% 0 0);
  --color-muted: oklch(45% 0 0);
  --color-rule: oklch(86% 0 0);
  --color-accent: oklch(32% 0 0);
  --color-accent-ink: oklch(100% 0 0);
  --color-focus: oklch(40% 0 0);
  --font-display: var(--font-geist-serif), ui-serif, Georgia, serif;
  --font-body: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
  --font-outlier: var(--font-geist-mono), ui-monospace, monospace;
  --radius-card: 0px;
  --radius-pill: 0px;
  --rule-hair: 1px;
  --shadow-card: none;
}
```

The spacing scale, the type scale, the easings and the durations live in `tokens.css`.

## Controls

- Primary: ink fill, paper type · square corners · 40px (app) / 48px (public)
- Secondary: 1px rule · same corners and height

## Identity Motif

- Optical viewfinder on the home name lockup (`ViewfinderFrame`, type-skeleton `TypeGuides`, rule-of-thirds, static `FocusReticle`). Crop corners on photographs (About portrait, `TileImage`, `HoverImageFrame`). Section rules, certs, Contact, footer, `/blogs` headings, and 404/500 stay clean. Zero fake camera HUD telemetry.

## Motion

- Character: one quiet entrance settle on load; peel and About pin stay as scroll stories; under reduced motion everything ends at once.

## Exports

`apps/web/app/styles/tokens.css` in this project. Hallmark roles alias the HSL `--background` / `--foreground` sheet Tailwind already uses.
