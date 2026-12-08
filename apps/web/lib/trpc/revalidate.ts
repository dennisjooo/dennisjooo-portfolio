import { revalidatePath, revalidateTag } from "next/cache";
import { CONTENT_CACHE_TAG } from "@/lib/constants/cache";

const GENERATED_ROUTES = [
  "/llms.txt",
  "/llms-full.txt",
  "/sitemap.xml",
  "/shots",
  "/shots/[id]",
  "/markdown/blogs/[slug]",
];

export function revalidateContent() {
  revalidateTag(CONTENT_CACHE_TAG, { expire: 0 });
  for (const route of GENERATED_ROUTES) {
    revalidatePath(route, route.includes("[") ? "page" : undefined);
  }
}
