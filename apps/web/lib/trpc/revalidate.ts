import { revalidateTag } from "next/cache";
import { CONTENT_CACHE_TAG } from "@/lib/constants/cache";

export function revalidateContent() {
  revalidateTag(CONTENT_CACHE_TAG, { expire: 0 });
}
