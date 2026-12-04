import {
  createLoader,
  createSerializer,
  parseAsStringLiteral,
} from "nuqs/server";
import {
  DEFAULT_SHOT_SORT,
  GALLERY_SORT_KEYS,
  SORT_DIRECTIONS,
  type GallerySortKey,
  type SortDirection,
} from "@/schemas/shot-sort";

// The one definition of the public gallery URL state: sort only. Later pages load in
// place as the visitor scrolls, so the cursor never reaches the URL.
export const gallerySearchParams = {
  sort: parseAsStringLiteral(GALLERY_SORT_KEYS).withDefault(
    DEFAULT_SHOT_SORT.key,
  ),
  direction: parseAsStringLiteral(SORT_DIRECTIONS).withDefault(
    DEFAULT_SHOT_SORT.direction,
  ),
};

export const loadGallerySearchParams = createLoader(gallerySearchParams);
export const serializeGallerySearchParams =
  createSerializer(gallerySearchParams);

/** Shot page link that keeps the gallery order, so previous and next follow it. */
export function shotHref(
  id: string,
  view: { sort: GallerySortKey; direction: SortDirection },
): string {
  return `/shots/${id}${serializeGallerySearchParams(view)}`;
}
