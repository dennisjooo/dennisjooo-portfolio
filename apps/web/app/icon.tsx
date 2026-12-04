import { renderFavicon } from "@/lib/og/faviconImage";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return renderFavicon(size);
}
