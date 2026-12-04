"use client";

import { ArrowUpDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useQueryStates } from "nuqs";
import { navButtonClassName } from "@/components/layout/navbar/navButtonClassName";
import {
  gallerySearchParams,
  serializeGallerySearchParams,
} from "@/components/shots/gallery-search-params";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { GALLERY_SORT_OPTIONS, gallerySortValue } from "@/schemas/shot-sort";

function useGallerySort() {
  const router = useRouter();
  const [{ sort, direction }] = useQueryStates(gallerySearchParams);

  return {
    value: gallerySortValue({ key: sort, direction }),
    select(next: string) {
      const option = GALLERY_SORT_OPTIONS.find(
        (item) => gallerySortValue(item) === next,
      );
      if (!option) return;
      router.push(
        `/shots${serializeGallerySearchParams({
          sort: option.key,
          direction: option.direction,
        })}`,
      );
    },
  };
}

/** Header menu, for screens without room for the side rail. */
export function GallerySortSelect() {
  const { value, select } = useGallerySort();

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={SHOT_COPY.sortLabel}
          className={cn(navButtonClassName, "xl:hidden")}
        >
          <ArrowUpDown className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        collisionPadding={12}
        className="max-w-[calc(100vw-1.5rem)] min-w-44"
      >
        <DropdownMenuRadioGroup value={value} onValueChange={select}>
          {GALLERY_SORT_OPTIONS.map((option) => {
            const optionValue = gallerySortValue(option);
            return (
              <DropdownMenuRadioItem
                key={optionValue}
                value={optionValue}
                className="min-h-11 px-2.5"
              >
                {SHOT_COPY.sortOptions[optionValue]}
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Right-edge rail in the style of the blog's table of contents. */
export function GallerySortRail() {
  const { value, select } = useGallerySort();

  return (
    <div className="fixed inset-y-0 right-6 z-10 hidden items-center xl:flex">
      <nav
        aria-label={SHOT_COPY.sortLabel}
        className="group/rail relative border border-transparent p-3 transition-colors duration-200 focus-within:border-border focus-within:bg-background hover:border-border hover:bg-background"
      >
        <span
          aria-hidden
          className="absolute -top-8 left-0 pl-3 font-mono text-xs whitespace-nowrap text-muted-foreground opacity-0 group-focus-within/rail:opacity-100 group-hover/rail:opacity-100"
        >
          {SHOT_COPY.sortLabel}
        </span>
        <ul className="flex flex-col">
          {GALLERY_SORT_OPTIONS.map((option) => {
            const optionValue = gallerySortValue(option);
            const isActive = optionValue === value;
            return (
              <li key={optionValue}>
                <button
                  type="button"
                  aria-current={isActive ? "true" : undefined}
                  onClick={() => select(optionValue)}
                  className="group flex h-6 items-center gap-0 group-focus-within/rail:gap-3 group-hover/rail:gap-3"
                >
                  <span
                    aria-hidden
                    className={cn(
                      "h-px transition-colors duration-200",
                      isActive
                        ? "w-6 bg-accent"
                        : "w-3 bg-border group-hover:bg-muted-foreground",
                    )}
                  />
                  <span
                    className={cn(
                      "w-0 truncate text-left font-serif text-sm opacity-0 transition-colors duration-200 group-focus-within/rail:w-40 group-focus-within/rail:opacity-100 group-hover/rail:w-40 group-hover/rail:opacity-100",
                      isActive
                        ? "font-medium text-accent"
                        : "text-muted-foreground group-hover:text-foreground",
                    )}
                  >
                    {SHOT_COPY.sortOptions[optionValue]}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
