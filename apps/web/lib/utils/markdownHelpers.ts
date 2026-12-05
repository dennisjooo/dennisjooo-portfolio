import GithubSlugger from "github-slugger";

export interface Heading {
  id: string;
  text: string;
  level: number;
}

export function extractHeadings(markdown: string): Heading[] {
  const headingRegex = /^(#{1,6})\s+(.+)$/gm;
  const headings: Heading[] = [];
  const slugger = new GithubSlugger();
  let match;

  // Ids must match rehype-slug, which sees rendered headings: no code blocks, no link syntax.
  const prose = markdown.replace(/^(```|~~~)[\s\S]*?^\1.*$/gm, "");

  while ((match = headingRegex.exec(prose)) !== null) {
    const level = match[1].length;
    const text = match[2]
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[*`]/g, "")
      .trim();
    const id = slugger.slug(text);

    headings.push({ id, text, level });
  }

  return headings;
}
