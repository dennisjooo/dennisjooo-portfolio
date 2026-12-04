import type { ReactNode } from "react";
import {
  monoFontFamily,
  sansFontFamily,
  serifFontFamily,
} from "@/lib/og/serifFont";
import { OG_INK, OG_MUTED, OG_RULE } from "@/lib/og/ogPalette";

export { OgBackground } from "./OgBackground";
export { OG_INK, OG_MUTED, OG_PAPER, OG_RULE } from "./ogPalette";

export const OG_SIZE = { width: 1200, height: 630 };

export function OgDivider({ width = 64 }: { width?: number }) {
  return (
    <div
      style={{
        display: "flex",
        width,
        height: 1,
        backgroundColor: OG_INK,
        opacity: 0.18,
      }}
    />
  );
}

export function OgSerifTitle({
  children,
  fontSize = 84,
}: {
  children: ReactNode;
  fontSize?: number;
}) {
  return (
    <div
      style={{
        display: "flex",
        fontFamily: serifFontFamily,
        fontSize,
        fontWeight: 400,
        color: OG_INK,
        letterSpacing: "-0.035em",
        lineHeight: 1.1,
      }}
    >
      {children}
    </div>
  );
}

export function OgSansCopy({
  children,
  fontSize = 22,
}: {
  children: ReactNode;
  fontSize?: number;
}) {
  return (
    <div
      style={{
        display: "flex",
        fontFamily: sansFontFamily,
        fontSize,
        fontWeight: 400,
        color: OG_MUTED,
        lineHeight: 1.4,
      }}
    >
      {children}
    </div>
  );
}

export function OgMonoLabel({
  children,
  size = "sm",
}: {
  children: ReactNode;
  size?: "sm" | "md";
}) {
  return (
    <div
      style={{
        display: "flex",
        fontFamily: monoFontFamily,
        fontSize: size === "md" ? 18 : 14,
        fontWeight: 400,
        color: OG_MUTED,
      }}
    >
      {children}
    </div>
  );
}

function OgViewfinderCorner({
  position,
}: {
  position: "tl" | "tr" | "bl" | "br";
}) {
  const size = 16;
  const hair = `1px solid ${OG_INK}`;
  const isTop = position === "tl" || position === "tr";
  const isLeft = position === "tl" || position === "bl";

  return (
    <div
      style={{
        display: "flex",
        position: "absolute",
        width: size,
        height: size,
        top: isTop ? -1 : "auto",
        bottom: isTop ? "auto" : -1,
        left: isLeft ? -1 : "auto",
        right: isLeft ? "auto" : -1,
        borderTop: isTop ? hair : "0px solid transparent",
        borderBottom: isTop ? "0px solid transparent" : hair,
        borderLeft: isLeft ? hair : "0px solid transparent",
        borderRight: isLeft ? "0px solid transparent" : hair,
        opacity: 0.5,
      }}
    />
  );
}

function OgNameLine({
  children,
  borderTop,
}: {
  children: ReactNode;
  borderTop?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        borderTop: borderTop ? `1px solid ${OG_RULE}` : "0px solid transparent",
        borderBottom: `1px solid ${OG_RULE}`,
        padding: "4px 32px",
      }}
    >
      <div
        style={{
          display: "flex",
          fontFamily: serifFontFamily,
          fontSize: 118,
          fontWeight: 400,
          color: OG_INK,
          letterSpacing: "-0.035em",
          lineHeight: 1.04,
        }}
      >
        {children}
      </div>
    </div>
  );
}

export function OgHeroLockup({
  firstName,
  lastName,
  tagline,
  location,
}: {
  firstName: string;
  lastName: string;
  tagline: string;
  location: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: "72px 80px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          position: "relative",
          width: "100%",
          borderLeft: `1px solid ${OG_RULE}`,
          borderRight: `1px solid ${OG_RULE}`,
        }}
      >
        <OgViewfinderCorner position="tl" />
        <OgViewfinderCorner position="tr" />
        <OgViewfinderCorner position="bl" />
        <OgViewfinderCorner position="br" />

        <div
          style={{
            display: "flex",
            position: "absolute",
            top: 0,
            bottom: 0,
            left: "33.33%",
            width: 1,
            backgroundColor: OG_RULE,
            opacity: 0.7,
          }}
        />
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: 0,
            bottom: 0,
            left: "66.66%",
            width: 1,
            backgroundColor: OG_RULE,
            opacity: 0.7,
          }}
        />

        <OgNameLine borderTop>{firstName}</OgNameLine>
        <OgNameLine>{lastName}</OgNameLine>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "baseline",
          justifyContent: "space-between",
          width: "100%",
          marginTop: 28,
        }}
      >
        <OgSansCopy>{tagline}</OgSansCopy>
        <OgMonoLabel size="md">{location}</OgMonoLabel>
      </div>
    </div>
  );
}
