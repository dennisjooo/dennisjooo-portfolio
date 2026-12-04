// Sort keys are names, not Mongo fields. Data access maps each one to a field (11.8).
export const SHOT_SORT_KEYS = [
  "date",
  "added",
  "title",
  "place",
  "status",
  "kept",
] as const;
export type ShotSortKey = (typeof SHOT_SORT_KEYS)[number];

// Public gallery can order by these. Status and kept stay admin-only.
export const GALLERY_SORT_KEYS = [
  "date",
  "added",
  "title",
  "place",
] as const satisfies readonly ShotSortKey[];
export type GallerySortKey = (typeof GALLERY_SORT_KEYS)[number];

export const SORT_DIRECTIONS = ["asc", "desc"] as const;
export type SortDirection = (typeof SORT_DIRECTIONS)[number];

export type ShotSort = { key: ShotSortKey; direction: SortDirection };
export type GallerySortValue = `${GallerySortKey}:${SortDirection}`;

export const DEFAULT_SHOT_SORT = {
  key: "added",
  direction: "desc",
} as const satisfies ShotSort;

export const GALLERY_SORT_OPTIONS = [
  { key: "added", direction: "desc" },
  { key: "added", direction: "asc" },
  { key: "date", direction: "desc" },
  { key: "date", direction: "asc" },
  { key: "title", direction: "asc" },
  { key: "title", direction: "desc" },
  { key: "place", direction: "asc" },
  { key: "place", direction: "desc" },
] as const satisfies readonly ShotSort[];

export function gallerySortValue(sort: {
  key: GallerySortKey;
  direction: SortDirection;
}): GallerySortValue {
  return `${sort.key}:${sort.direction}`;
}

export function isSameSort(a: ShotSort, b: ShotSort): boolean {
  return a.key === b.key && a.direction === b.direction;
}
