import type { CSSProperties } from "react";
import { SITE_MARK } from "@/lib/constants/site";

const FRAMES = Array.from({ length: 6 }, (_, i) => i);
const LAST_FRAME = FRAMES.length - 1;

export function SsrCover() {
  return (
    <div id="__ssr_cover" aria-hidden="true" suppressHydrationWarning>
      <div id="__ssr_loader">
        <div className="ssr-contact">
          {FRAMES.map((i) => (
            <i
              key={i}
              className={i === LAST_FRAME ? "last" : undefined}
              style={{ "--i": i } as CSSProperties}
            >
              {i === LAST_FRAME ? <b>{SITE_MARK}</b> : null}
            </i>
          ))}
        </div>
      </div>
    </div>
  );
}
