"use client";

import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useQueryStates } from "nuqs";
import {
  gallerySearchParams,
  serializeGallerySearchParams,
} from "@/components/shots/gallery-search-params";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { GALLERY_SORT_OPTIONS, gallerySortValue } from "@/schemas/shot-sort";

export function GallerySortSelect() {
  const router = useRouter();
  const [{ sort, direction }] = useQueryStates(gallerySearchParams);
  const value = gallerySortValue({ key: sort, direction });

  function select(next: string) {
    const option = GALLERY_SORT_OPTIONS.find(
      (item) => gallerySortValue(item) === next,
    );
    if (!option) return;
    router.push(
      `/shots${serializeGallerySearchParams({
        sort: option.key,
        direction: option.direction,
      })}`,
      { scroll: false },
    );
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" className="h-11 gap-2">
          <span className="sr-only">{SHOT_COPY.sortLabel}: </span>
          {SHOT_COPY.sortOptions[value]}
          <ChevronDown aria-hidden className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        collisionPadding={12}
        className="min-w-44"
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
