import { renderFavicon } from "@/lib/og/faviconImage";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return renderFavicon(size);
}
