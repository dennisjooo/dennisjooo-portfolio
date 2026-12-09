"use client";

import { POST_GRID_CLASS } from "./postCard";
import { useInfiniteQuery } from "@tanstack/react-query";
import { ContactLoader } from "@/components/loader/ContactLoader";
import { PUBLIC_LIST_PAGE_SIZE } from "@/lib/constants/blogsList";
import { useTRPC } from "@/lib/trpc/client";
import type { BlogListItem } from "@/lib/types/blogList";
import type { Page } from "@/lib/types/pagination";
import { ContentCard } from "./ContentCard";
import { FeaturedCard } from "./FeaturedCard";
import { PaginatedList } from "./PaginatedList";
import { toPostCard } from "./postCard";
import { fromFirstPage, usePaginatedList } from "./usePaginatedList";

export function BlogsList({ firstPage }: { firstPage: Page<BlogListItem> }) {
  const trpc = useTRPC();
  const list = usePaginatedList(
    useInfiniteQuery(
      trpc.blogs.list.infiniteQueryOptions(
        { limit: PUBLIC_LIST_PAGE_SIZE, type: "all" },
        fromFirstPage(firstPage),
      ),
    ),
    "800px",
  );
  const [featured, ...rest] = list.items;

  return (
    <div className="w-full">
      {featured && (
        <div className="mb-8 md:mb-16">
          <FeaturedCard wide priority post={toPostCard(featured)} />
        </div>
      )}

      {(rest.length > 0 || !featured) && (
        <PaginatedList
          list={list}
          items={rest}
          itemName="item"
          emptyMessage="No content found"
          gridClassName={POST_GRID_CLASS}
          loadingMoreFallback={
            <div className="flex justify-center py-6">
              <ContactLoader size="md" label="Loading more posts" />
            </div>
          }
          keyExtractor={(post) => post.slug}
          renderItem={(post) => <ContentCard post={toPostCard(post)} />}
        />
      )}
    </div>
  );
}
