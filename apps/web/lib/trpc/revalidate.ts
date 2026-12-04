import { revalidateTag } from "next/cache";
import { ALL_CONTENT_CACHE_TAGS } from "@/lib/constants/cache";

export function revalidateContent() {
  ALL_CONTENT_CACHE_TAGS.forEach((tag) => revalidateTag(tag, { expire: 0 }));
}
