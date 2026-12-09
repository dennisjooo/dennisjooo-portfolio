import type { CSSProperties } from "react";
import type { Frame } from "@/components/shots/image-frame";

export const SHOT_ARTICLE_CLASS =
  "shot-article mx-auto w-full max-w-[45rem] min-w-0 px-4 pb-12 lg:max-w-none lg:px-8";

export const SHOT_CAPTION_SHEET_CLASS =
  "relative z-10 mt-[calc(var(--shot-frame-h)*-1)] flex min-h-(--shot-frame-h) flex-col justify-end";

export const SHOT_CAPTION_SCRIM_CLASS =
  "bg-gradient-to-t from-background from-[calc(100%-2.5rem)] via-background/80 via-[calc(100%-1.25rem)] to-background/0 pt-10 lg:contents lg:bg-none lg:pt-0";

export const SHOT_PHOTO_BOX_CLASS =
  "shot-photo-box w-full min-w-0 max-lg:h-(--shot-frame-h) max-lg:min-h-48";

export const SHOT_SIDE_COLUMN_CLASS =
  "contents lg:grid lg:grid-rows-[auto_minmax(0,1fr)_auto]";

export function shotFrameStyle(frame: Frame) {
  return { "--shot-w": frame.width, "--shot-h": frame.height } as CSSProperties;
}
