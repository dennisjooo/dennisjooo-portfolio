"use client";

import ProjectLinks from "@/components/blogs/article/ProjectLinks";
import TableOfContents from "@/components/blogs/article/TableOfContents";
import ReadingProgress from "@/components/shared/scroll/ReadingProgress";
import { ArticleHero } from "@/components/blogs/article/ArticleHero";
import type { Blog } from "@/lib/db/schema";
import {
  formatProjectDate,
  calculateReadTime,
  countWords,
} from "@/lib/utils/projectFormatting";
import { m } from "@/components/motion";
import { PhotoPreviewProvider } from "@/components/shared/photo/PhotoPreviewProvider";
import { Heading } from "@/lib/utils/markdownHelpers";

interface ArticlePageClientProps {
  project: Blog;
  headings: Heading[];
  children: React.ReactNode;
}

export default function ArticlePageClient({
  project,
  headings,
  children,
}: ArticlePageClientProps) {
  const wordCount = countWords(project.blogPost);
  const readTime = calculateReadTime(project.blogPost);

  return (
    <>
      <ReadingProgress />
      <TableOfContents headings={headings} />
      <PhotoPreviewProvider>
        <div className="min-h-screen bg-background text-foreground">
          <article className="mx-auto w-full max-w-4xl px-6 py-24 md:py-28">
            <ArticleHero
              title={project.title}
              description={project.description}
              date={formatProjectDate(project.date)}
              wordCount={wordCount}
              readTime={readTime}
              imageUrl={project.imageUrl ?? undefined}
              type={project.type}
            />

            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.32 }}
              className="mb-16"
            >
              {children}
            </m.div>

            {project.links && project.links.length > 0 && (
              <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.32 }}
              >
                <ProjectLinks links={project.links} />
              </m.div>
            )}
          </article>
        </div>
      </PhotoPreviewProvider>
    </>
  );
}
