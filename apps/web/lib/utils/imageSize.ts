/**
 * Markdown images carry a size either as typed, `url =WxH`, or as the
 * `url#dim=WxH` form a URL can hold. Both sides may be empty.
 */
const SIZE_SUFFIX = /(?:\s+=|#dim=)(\d*)x(\d*)$/;

export function splitImageSize(url: string) {
  const match = SIZE_SUFFIX.exec(url);
  if (!match) return { src: url };
  return {
    src: url.slice(0, match.index),
    width: Number(match[1]) || undefined,
    height: Number(match[2]) || undefined,
    hash: `#dim=${match[1]}x${match[2]}`,
  };
}

export function encodeImageSizes(markdown: string): string {
  return markdown.replace(
    /!\[([^\]]*)\]\((\S+)\s+=(\d*)x(\d*)(?:\s+"([^"]*)")?\)/g,
    (_, alt, url, width, height, title) =>
      `![${alt}](${url}#dim=${width}x${height}${title ? ` "${title}"` : ""})`,
  );
}
