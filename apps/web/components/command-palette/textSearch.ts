const CONTEXT_CHARS = 40;

export interface SearchOptions {
  caseSensitive: boolean;
  exactMatch: boolean;
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildWholeWordPattern(escaped: string): string {
  // Treat dots as part of identifiers (e.g. "Three.js") so whole-word
  // search does not match a prefix before a file extension or package name.
  return `(?<![\\w.])${escaped}(?![\\w.])`;
}

function buildSearchRegex(
  term: string,
  options: SearchOptions,
  global = false,
): RegExp | null {
  if (!term) return null;

  const escaped = escapeRegex(term);
  const pattern = options.exactMatch ? buildWholeWordPattern(escaped) : escaped;
  const flags = `${options.caseSensitive ? "" : "i"}${global ? "g" : ""}`;

  return new RegExp(pattern, flags);
}

export function matchesSearch(
  text: string,
  term: string,
  options: SearchOptions,
): boolean {
  const regex = buildSearchRegex(term, options);
  if (!regex) return false;
  return regex.test(text);
}

export function getContextSnippet(
  text: string,
  searchTerm: string,
  options: SearchOptions,
): string | null {
  const regex = buildSearchRegex(searchTerm, options);
  if (!regex) return null;

  const match = regex.exec(text);
  if (!match) return null;

  const index = match.index;
  const matchLength = match[0].length;

  const start = Math.max(0, index - CONTEXT_CHARS);
  const end = Math.min(text.length, index + matchLength + CONTEXT_CHARS);

  let snippet = text.slice(start, end);

  if (start > 0) snippet = "..." + snippet;
  if (end < text.length) snippet = snippet + "...";

  return snippet;
}

/** The text cut at every match: odd positions are the matches. */
export function splitOnMatches(
  text: string,
  searchTerm: string,
  options: SearchOptions,
): string[] {
  const regex = buildSearchRegex(searchTerm, options, true);
  if (!regex) return [text];
  return text.split(new RegExp(`(${regex.source})`, regex.flags));
}
