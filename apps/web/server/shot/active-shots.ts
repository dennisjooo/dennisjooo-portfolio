import { unstable_cache } from "next/cache";
import { findAllActiveShots } from "@/data-access/shot/postgres-shot-repository";
import type { Shot } from "@/domain/shot/shot";
import { CACHE_CONFIG, CONTENT_CACHE_TAG } from "@/lib/constants/cache";
import type { ShotPublicDto } from "@/schemas/shot-dto";
import type { ShotIndexEntry } from "@/lib/site-manifest/fetchShotIndex";
import type { GallerySortKey, ShotSort } from "@/schemas/shot-sort";

export type ActiveShot = ShotPublicDto & { createDate: string };

export type ActiveShots = {
  items: ActiveShot[];
  total: number;
};

function toActiveShot(shot: Shot): ActiveShot {
  return {
    id: shot.id,
    title: shot.title,
    place: shot.place,
    takenAt: shot.takenAt.toISOString(),
    ...(shot.notes ? { notes: shot.notes } : {}),
    imageUrl: shot.imageUrl,
    thumbUrl: shot.thumbUrl,
    createDate: shot.createDate.toISOString(),
  };
}

const loadActiveShots = unstable_cache(
  async (): Promise<ActiveShots> => {
    const items = (await findAllActiveShots()).map(toActiveShot);
    return { items, total: items.length };
  },
  ["active-shots"],
  { revalidate: CACHE_CONFIG.REVALIDATE, tags: [CONTENT_CACHE_TAG] },
);

export function getActiveShots(): Promise<ActiveShots> {
  return loadActiveShots();
}

const sortValues: Record<GallerySortKey, (shot: ActiveShot) => string> = {
  date: (shot) => shot.takenAt,
  added: (shot) => shot.createDate,
  title: (shot) => shot.title.toLowerCase(),
  place: (shot) => shot.place.toLowerCase(),
};

function compareText(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function sortActiveShots(
  shots: ActiveShot[],
  sort: ShotSort,
): ActiveShot[] {
  const value = sortValues[sort.key as GallerySortKey];
  const sign = sort.direction === "asc" ? 1 : -1;
  return [...shots].sort(
    (a, b) =>
      sign * (compareText(value(a), value(b)) || compareText(a.id, b.id)),
  );
}

export async function getActiveShotIndex(): Promise<ShotIndexEntry[]> {
  const { items } = await getActiveShots();
  return sortActiveShots(items, { key: "date", direction: "desc" }).map(
    (shot) => ({
      id: shot.id,
      title: shot.title,
      place: shot.place,
      notes: shot.notes ?? "",
      takenAt: shot.takenAt,
    }),
  );
}
