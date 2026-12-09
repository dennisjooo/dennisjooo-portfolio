import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import BackToTop from "@/components/shared/scroll/BackToTop";
import ArticlePageClient from "@/components/blogs/article/ArticlePageClient";
import ArticleContent from "@/components/blogs/article/ArticleContent";
import { extractHeadings } from "@/lib/utils/markdownHelpers";
import { findBlogBySlug, getPublishedBlogBySlug } from "@/lib/data/blogs";
import { auth } from "@clerk/nextjs/server";
import { PreviewBanner } from "@/components/blogs/article/PreviewBanner";
import { BLOG_TYPE_LABELS } from "@/lib/constants/blogStatus";
import { SITE_URL, SITE_NAME } from "@/lib/constants/site";
import { resolveBlogSlug } from "@/lib/utils/urlHelpers";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
};

async function loadProject({ params, searchParams }: ProjectPageProps) {
  const { slug } = await params;
  const isPreview = (await searchParams).preview === "true";
  if (!isPreview) {
    return { slug, isPreview, project: await getPublishedBlogBySlug(slug) };
  }
  const { userId } = await auth();
  return {
    slug,
    isPreview,
    project: userId ? await findBlogBySlug(slug) : null,
  };
}

export async function generateMetadata(
  props: ProjectPageProps,
): Promise<Metadata> {
  const { slug, isPreview, project } = await loadProject(props);

  if (!project) {
    return {
      title: "Not found",
    };
  }

  return {
    title: project.title,
    description: project.description,
    alternates: {
      canonical: `/blogs/${slug}`,
      ...(!isPreview && { types: { "text/markdown": `/blogs/${slug}.md` } }),
    },
    openGraph: {
      title: project.title,
      description: project.description,
      type: "article",
      url: `/blogs/${slug}`,
      publishedTime: new Date(project.date).toISOString(),
      authors: [SITE_NAME],
      section: BLOG_TYPE_LABELS[project.type],
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.description,
    },
  };
}

export default async function Page(props: ProjectPageProps) {
  const { slug, isPreview, project } = await loadProject(props);

  if (!project) {
    notFound();
  }

  const currentSlug = resolveBlogSlug(project.title, project.slug);
  if (currentSlug !== slug) {
    permanentRedirect(`/blogs/${currentSlug}`);
  }

  const headings = extractHeadings(project.blogPost);

  const blogPostingSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: project.title,
    description: project.description,
    datePublished: new Date(project.date).toISOString(),
    dateModified: new Date(project.updatedAt).toISOString(),
    author: {
      "@type": "Person",
      name: SITE_NAME,
      url: SITE_URL,
    },
    publisher: {
      "@type": "Person",
      name: SITE_NAME,
      url: SITE_URL,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/blogs/${slug}`,
    },
    ...(project.imageUrl && {
      image: {
        "@type": "ImageObject",
        url: project.imageUrl,
      },
    }),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingSchema) }}
      />
      {isPreview && <PreviewBanner status={project.status} slug={slug} />}
      <ArticlePageClient project={project} headings={headings}>
        <ArticleContent content={project.blogPost} />
      </ArticlePageClient>
      <BackToTop />
    </>
  );
}
