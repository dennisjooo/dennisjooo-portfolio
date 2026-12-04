const OPENING_QUOTE = /^[\u201C\u2018"']/;
const LETTER = /^\p{L}/u;
const WORD = /^[\p{L}'\u2019]+/u;
const IMMEDIATE_CONTRACTION = /^\p{L}(?:['\u2019]\p{L}+)+/u;
const SHORT_CONTRACTION_MAX = 4;

export function splitDropCap(
  text: string,
): { cap: string; rest: string } | null {
  const body = text.replace(/^\s+/, "");
  if (!body) return null;

  const opening = body.match(OPENING_QUOTE)?.[0] ?? "";
  const afterQuote = body.slice(opening.length);
  if (!LETTER.test(afterQuote)) return null;

  const word = afterQuote.match(WORD)?.[0] ?? afterQuote[0];
  const immediate = afterQuote.match(IMMEDIATE_CONTRACTION)?.[0];
  const shortWord =
    word.length <= SHORT_CONTRACTION_MAX && /['\u2019]/.test(word)
      ? word
      : null;

  const cap = opening + (immediate ?? shortWord ?? afterQuote[0]);
  return { cap, rest: body.slice(cap.length) };
}

type HastNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

const LEAD_CLASS = "article-lead";

export function isImageParagraph(node: HastNode | undefined): boolean {
  return (
    node?.children?.some(
      (child) => child.type === "element" && child.tagName === "img",
    ) ?? false
  );
}

export function isLeadParagraph(node: HastNode | undefined): boolean {
  return [node?.properties?.className].flat().includes(LEAD_CLASS);
}

export function rehypeLeadParagraph() {
  return (tree: HastNode) => {
    const lead = tree.children?.find(
      (child) =>
        child.type === "element" &&
        child.tagName === "p" &&
        !isImageParagraph(child),
    );
    if (!lead) return;

    const existing = [lead.properties?.className ?? []].flat();
    lead.properties = {
      ...lead.properties,
      className: [...existing, LEAD_CLASS],
    };
  };
}
