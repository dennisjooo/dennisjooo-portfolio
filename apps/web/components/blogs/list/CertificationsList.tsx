"use client";

import { CERTIFICATION_GRID_CLASS } from "./postCard";
import { useInfiniteQuery } from "@tanstack/react-query";
import { PUBLIC_LIST_PAGE_SIZE } from "@/lib/constants/blogsList";
import type { Certification } from "@/lib/db/schema";
import { useTRPC } from "@/lib/trpc/client";
import type { Page } from "@/lib/types/pagination";
import { CertificationCard } from "./CertificationCard";
import { PaginatedList } from "./PaginatedList";
import { CertificationsListSkeleton } from "./skeletons";
import { fromFirstPage, usePaginatedList } from "./usePaginatedList";

export function CertificationsList({
  firstPage,
}: {
  firstPage: Page<Certification>;
}) {
  const trpc = useTRPC();
  const list = usePaginatedList(
    useInfiniteQuery(
      trpc.certifications.list.infiniteQueryOptions(
        { limit: PUBLIC_LIST_PAGE_SIZE },
        fromFirstPage(firstPage),
      ),
    ),
  );

  return (
    <PaginatedList
      list={list}
      items={list.items}
      itemName="certification"
      emptyMessage="No certifications found"
      gridClassName={CERTIFICATION_GRID_CLASS}
      loadingMoreFallback={<CertificationsListSkeleton count={3} />}
      keyExtractor={(cert) => cert.id}
      renderItem={(cert, index) => (
        <CertificationCard certification={cert} index={index} />
      )}
    />
  );
}
