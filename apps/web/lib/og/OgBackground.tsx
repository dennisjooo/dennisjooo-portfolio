import type { ReactNode } from "react";
import { OG_INK, OG_PAPER, OG_RULE } from "@/lib/og/ogPalette";

export function OgBackground({
  children,
  backgroundImage,
}: {
  children: ReactNode;
  backgroundImage?: string | null;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        backgroundColor: OG_PAPER,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {backgroundImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- OG ImageResponse requires native img
        <img
          src={backgroundImage}
          alt=""
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.1,
          }}
        />
      ) : null}

      <div
        style={{
          display: "flex",
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 1,
          backgroundColor: OG_RULE,
        }}
      />
      <div
        style={{
          display: "flex",
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 1,
          backgroundColor: OG_INK,
          opacity: 0.12,
        }}
      />

      {children}
    </div>
  );
}
