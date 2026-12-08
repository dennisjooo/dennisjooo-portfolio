import { getPublishedBlogBySlug } from "@/lib/data/blogs";
import { buildPostMarkdown } from "@/lib/site-manifest/generate";
import { textResponse } from "@/lib/site-manifest/response";

export const revalidate = 3600;

export function generateStaticParams() {
  return [];
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const post = await getPublishedBlogBySlug(slug);
  if (!post) {
    return new Response("Not found", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  return textResponse(buildPostMarkdown(post), "text/markdown");
}
