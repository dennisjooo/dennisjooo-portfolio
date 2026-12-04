import { CompactCard } from "@/components/blogs/list/ContentCard";
import { FeaturedCard } from "@/components/blogs/list/FeaturedCard";
import type { PostCard } from "@/components/blogs/list/postCard";

export function PostsBento({ posts }: { posts: PostCard[] }) {
  const [lead, ...rest] = posts;
  if (!lead) return null;

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      <div
        className={`lg:flex ${rest.length > 0 ? "lg:col-span-7" : "lg:col-span-12"}`}
      >
        <FeaturedCard post={lead} />
      </div>
      {rest.length > 0 && (
        <div className="flex flex-col divide-y divide-border lg:col-span-5">
          {rest.map((post, index) => (
            <div
              key={post.slug}
              className="py-10 first:pt-0 last:pb-0 lg:flex lg:flex-1 lg:items-center"
            >
              <CompactCard post={post} index={index} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
