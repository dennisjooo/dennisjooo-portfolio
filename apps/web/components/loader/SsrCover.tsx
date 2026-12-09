import type { CSSProperties } from "react";
import { SITE_MARK } from "@/lib/constants/site";

const STATUS_LINES = [
  "focusing...",
  "warming up the model...",
  "picking a film stock...",
];

const DJ_ROWS = ["XX....X", "X.X...X", "X.X...X", "X.X.X.X", "XX..XX."];
const GRID_CELLS = DJ_ROWS.flatMap((row) =>
  Array.from(row, (ch) => ch === "X"),
);
const CONTACT_FRAMES = Array.from({ length: 6 }, (_, i) => i);
const LAST_FRAME = CONTACT_FRAMES.length - 1;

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
            {GRID_CELLS.map((on, i) => (
              <i key={i} className={on ? "on" : undefined} style={step(i)} />
            ))}
            <span className="ssr-c ssr-c-tl" />
            <span className="ssr-c ssr-c-tr" />
            <span className="ssr-c ssr-c-bl" />
            <span className="ssr-c ssr-c-br" />
          </div>
        </div>
        <div className="ssr-v ssr-v-contact">
          <div className="ssr-contact">
            {CONTACT_FRAMES.map((i) =>
              i === LAST_FRAME ? (
                <i key={i} className="last" style={step(i)}>
                  <b>{SITE_MARK}</b>
                </i>
              ) : (
                <i key={i} style={step(i)} />
              ),
            )}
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
              <div className="ssr-by">{SITE_MARK}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
