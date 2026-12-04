import { ImageResponse } from "next/og";
import {
  SITE_LOCATION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_TITLE,
} from "@/lib/constants/site";
import { loadOgFonts } from "@/lib/og/serifFont";
import { OG_SIZE, OgBackground, OgHeroLockup } from "@/lib/og/createOgImage";

export const alt = SITE_TITLE;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function OgImage() {
  const fonts = await loadOgFonts();
  const [firstName, ...rest] = SITE_NAME.split(" ");
  const lastName = rest.join(" ");

  return new ImageResponse(
    <OgBackground>
      <OgHeroLockup
        firstName={firstName ?? SITE_NAME}
        lastName={lastName}
        tagline={SITE_TAGLINE}
        location={SITE_LOCATION}
      />
    </OgBackground>,
    { ...size, fonts },
  );
}
