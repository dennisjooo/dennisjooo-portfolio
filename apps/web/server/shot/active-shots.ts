import { unstable_cache } from "next/cache";
import { findAllActiveShots } from "@/data-access/shot/postgres-shot-repository";
import { CACHE_CONFIG, CONTENT_CACHE_TAG } from "@/lib/constants/cache";
import type { ShotIndexEntry, ShotPublicDto } from "@/schemas/shot-dto";
import type { GallerySortKey, SortDirection } from "@/schemas/shot-sort";
import { toShotPublicDto } from "@/server/shot/shot-dto";

export const getActiveShots = unstable_cache(
  async () => (await findAllActiveShots()).map(toShotPublicDto),
  ["active-shots"],
  { revalidate: CACHE_CONFIG.REVALIDATE, tags: [CONTENT_CACHE_TAG] },
);

const sortValues: Record<GallerySortKey, (shot: ShotPublicDto) => string> = {
  date: (shot) => shot.takenAt,
  added: (shot) => shot.createDate,
  title: (shot) => shot.title.toLowerCase(),
  place: (shot) => shot.place.toLowerCase(),
};

function compareText(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function sortActiveShots(
  shots: ShotPublicDto[],
  sort: { key: GallerySortKey; direction: SortDirection },
): ShotPublicDto[] {
  const value = sortValues[sort.key];
  const sign = sort.direction === "asc" ? 1 : -1;
  return [...shots].sort(
    (a, b) =>
      sign * (compareText(value(a), value(b)) || compareText(a.id, b.id)),
  );
}

export async function getActiveShotIndex(): Promise<ShotIndexEntry[]> {
  const shots = await getActiveShots();
  return sortActiveShots(shots, { key: "date", direction: "desc" }).map(
    (shot) => ({
      id: shot.id,
      title: shot.title,
      place: shot.place,
      notes: shot.notes ?? "",
      takenAt: shot.takenAt,
    }),
  );
}
