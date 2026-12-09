import type { CSSProperties } from "react";
import { SITE_MARK } from "@/lib/constants/site";

const STATUS_LINES = [
  "focusing...",
  "warming up the model...",
  "picking a film stock...",
];

const GRID_CELLS = Array.from({ length: 9 }, (_, i) => i);
const CONTACT_FRAMES = Array.from({ length: 6 }, (_, i) => i);

function step(i: number): CSSProperties {
  return { "--i": i } as CSSProperties;
}

/** Every variant ships in the HTML; the inline theme script sets `data-loader` on <html> before paint to show one. */
export function SsrCover() {
  return (
    <div id="__ssr_cover" aria-hidden="true" suppressHydrationWarning>
      <div id="__ssr_loader">
        <div className="ssr-v ssr-v-grid">
          <div className="ssr-grid">
            {GRID_CELLS.map((i) => (
              <i key={i} style={step(i)} />
            ))}
            <span className="ssr-c ssr-c-tl" />
            <span className="ssr-c ssr-c-tr" />
            <span className="ssr-c ssr-c-bl" />
            <span className="ssr-c ssr-c-br" />
          </div>
        </div>
        <div className="ssr-v ssr-v-contact">
          <div className="ssr-contact">
            {CONTACT_FRAMES.map((i) => (
              <i key={i} style={step(i)} />
            ))}
          </div>
        </div>
        <div className="ssr-v ssr-v-mark">
          <div className="ssr-mark">{SITE_MARK}</div>
          <p className="ssr-status">
            {STATUS_LINES.map((line, i) => (
              <span key={line} style={step(i)}>
                {line}
              </span>
            ))}
          </p>
        </div>
        <div className="ssr-v ssr-v-bounce">
          <div className="ssr-bounce">
            <div className="ssr-bx">
              <div className="ssr-by" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
