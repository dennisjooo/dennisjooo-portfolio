import "server-only";
import { certifications, type Certification } from "@/lib/db";
import { queryPage } from "@/lib/db/paginate";
import { CACHE_TAGS } from "@/lib/constants/cache";
import { PUBLIC_LIST_PAGE_SIZE } from "@/lib/constants/blogsList";
import { cachedRead } from "@/lib/data/cached";
import { emptyPage } from "@/lib/types/pagination";

export const getCertifications = cachedRead(
  (cursor: string | null = null, limit: number = PUBLIC_LIST_PAGE_SIZE) =>
    queryPage({
      table: certifications,
      columns: { date: certifications.date },
      defaultSort: { key: "date", dir: "desc" },
      cursor,
      limit,
    }),
  { key: "certifications-list", tags: [CACHE_TAGS.certifications] },
  (...[, limit = PUBLIC_LIST_PAGE_SIZE]) => emptyPage<Certification>(limit),
);
