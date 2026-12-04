import { readFile } from "node:fs/promises";
import { join } from "node:path";

// next/og (Satori) cannot read woff2. TTF copies of Geist Serif / Sans / Mono Regular
// (from geist 1.9.x, SIL OFL) live next to this file. Upright only: Geist Serif has no italic.
const SERIF_PATH = join(process.cwd(), "lib/og/fonts/GeistSerif-Regular.ttf");
const SANS_PATH = join(process.cwd(), "lib/og/fonts/Geist-Regular.ttf");
const MONO_PATH = join(process.cwd(), "lib/og/fonts/GeistMono-Regular.ttf");

let serifCached: Buffer | null = null;
let sansCached: Buffer | null = null;
let monoCached: Buffer | null = null;

export async function loadSerifFont(): Promise<Buffer> {
  if (!serifCached) serifCached = await readFile(SERIF_PATH);
  return serifCached;
}

async function loadSansFont(): Promise<Buffer> {
  if (!sansCached) sansCached = await readFile(SANS_PATH);
  return sansCached;
}

async function loadMonoFont(): Promise<Buffer> {
  if (!monoCached) monoCached = await readFile(MONO_PATH);
  return monoCached;
}

export const serifFontFamily = "Geist Serif";
export const sansFontFamily = "Geist Sans";
export const monoFontFamily = "Geist Mono";

export async function loadOgFonts() {
  const [serif, sans, mono] = await Promise.all([
    loadSerifFont(),
    loadSansFont(),
    loadMonoFont(),
  ]);

  return [
    {
      name: serifFontFamily,
      data: serif,
      style: "normal" as const,
      weight: 400 as const,
    },
    {
      name: sansFontFamily,
      data: sans,
      style: "normal" as const,
      weight: 400 as const,
    },
    {
      name: monoFontFamily,
      data: mono,
      style: "normal" as const,
      weight: 400 as const,
    },
  ];
}
