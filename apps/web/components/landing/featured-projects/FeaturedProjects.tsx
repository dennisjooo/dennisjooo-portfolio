import { toPostCard } from "@/components/blogs/list/postCard";
import { EmptyState } from "@/components/shared/list/EmptyState";
import { SectionHeader } from "@/components/shared/layout/SectionHeader";
import { SectionShell } from "@/components/shared/layout/SectionShell";
import type { BlogListItem } from "@/lib/types/blogList";
import { PostsBento } from "./PostsBento";
import { ViewAllButton } from "./ViewAllButton";

export default function FeaturedProjects({
  projects,
}: {
  projects: BlogListItem[];
}) {
  return (
    <SectionShell id="projects" spacing="compact">
      <SectionHeader number="04." title="Blog" className="mb-10 md:mb-12" />
      {projects.length > 0 ? (
        <PostsBento posts={projects.map(toPostCard)} />
      ) : (
        <EmptyState message="Nothing featured yet. Published posts appear on the blog." />
      )}
      <ViewAllButton />
    </SectionShell>
  );
}
