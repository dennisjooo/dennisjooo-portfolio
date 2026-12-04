import { ImageResponse } from "next/og";
import { SITE_MARK } from "@/lib/constants/site";
import { OG_INK, OG_PAPER } from "@/lib/og/ogPalette";
import { loadSerifFont, serifFontFamily } from "@/lib/og/serifFont";

/** Keep the disc off the canvas edge so tab UIs do not clip it. */
const DISC_INSET_RATIO = 0.12;

type FaviconImageProps = {
  canvasSize: number;
};

function faviconDiscSize(canvasSize: number): number {
  const inset = Math.max(2, Math.round(canvasSize * DISC_INSET_RATIO));
  return canvasSize - inset * 2;
}

function faviconFontSize(canvasSize: number): number {
  return Math.round(faviconDiscSize(canvasSize) * 0.38);
}

function FaviconImage({ canvasSize }: FaviconImageProps) {
  const discSize = faviconDiscSize(canvasSize);
  const fontSize = faviconFontSize(canvasSize);
  const opticalShift = Math.round(fontSize * 0.06);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: discSize,
          height: discSize,
          borderRadius: "50%",
          backgroundColor: OG_PAPER,
          color: OG_INK,
          fontFamily: serifFontFamily,
          fontWeight: 400,
          fontSize,
          letterSpacing: "-0.05em",
          lineHeight: 1,
          paddingLeft: opticalShift,
        }}
      >
        {SITE_MARK}
      </div>
    </div>
  );
}

export async function renderFavicon(size: { width: number; height: number }) {
  const serif = await loadSerifFont();

  return new ImageResponse(<FaviconImage canvasSize={size.width} />, {
    ...size,
    fonts: [
      { name: serifFontFamily, data: serif, style: "normal", weight: 400 },
    ],
  });
}
