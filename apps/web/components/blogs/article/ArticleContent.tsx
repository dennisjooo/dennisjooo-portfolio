"use client";

import ReactMarkdown from "react-markdown";
import "katex/dist/katex.min.css";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import { markdownComponents } from "./Markdown/MarkdownComponents";
import { rehypeLeadParagraph } from "@/lib/utils/dropCap";
import { encodeImageSizes } from "@/lib/utils/imageSize";

interface ArticleContentProps {
  content: string;
}

export default function ArticleContent({ content }: ArticleContentProps) {
  return (
    <article className="article-content prose prose-sm max-w-none prose-gray sm:prose-base md:prose-lg dark:prose-invert prose-img:my-0 prose-picture:my-0">
      <ReactMarkdown
        components={markdownComponents}
        remarkPlugins={[remarkMath, remarkGfm]}
        rehypePlugins={[rehypeSlug, rehypeKatex, rehypeLeadParagraph]}
      >
        {encodeImageSizes(content)}
      </ReactMarkdown>
    </article>
  );
}
