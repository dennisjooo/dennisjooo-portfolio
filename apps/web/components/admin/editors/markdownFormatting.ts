const WRAPS = {
  bold: ["**", "**"],
  italic: ["*", "*"],
  code: ["`", "`"],
  codeBlock: ["```\n", "\n```"],
} as const;

const LINE_PREFIXES = {
  heading: "## ",
  unorderedList: "- ",
  orderedList: "1. ",
  blockquote: "> ",
} as const;

export type FormatType =
  keyof typeof WRAPS | keyof typeof LINE_PREFIXES | "link" | "horizontalRule";

export function replaceAndSelect(
  textarea: HTMLTextAreaElement,
  content: string,
  start: number,
  end: number,
  onContentChange: (content: string) => void,
) {
  onContentChange(content);
  setTimeout(() => {
    textarea.focus();
    textarea.setSelectionRange(start, end);
  }, 0);
}

function format(
  { selectionStart: start, selectionEnd: end, value }: HTMLTextAreaElement,
  type: FormatType,
): [content: string, start: number, end: number] {
  const selected = value.slice(start, end);
  const replace = (text: string) =>
    value.slice(0, start) + text + value.slice(end);

  if (type === "link") {
    const text = selected || "text";
    const [from, length] = selected ? [text.length + 3, 3] : [1, 4];
    return [replace(`[${text}](url)`), start + from, start + from + length];
  }
  if (type === "horizontalRule") {
    const rule = "\n---\n";
    return [replace(rule), start + rule.length, start + rule.length];
  }
  if (type in WRAPS) {
    const [before, after] = WRAPS[type as keyof typeof WRAPS];
    return [
      replace(before + selected + after),
      start + before.length,
      end + before.length,
    ];
  }
  const prefix = LINE_PREFIXES[type as keyof typeof LINE_PREFIXES];
  const lineStart = value.lastIndexOf("\n", start - 1) + 1;
  return [
    value.slice(0, lineStart) + prefix + value.slice(lineStart),
    start + prefix.length,
    end + prefix.length,
  ];
}

export function applyFormatting(
  textarea: HTMLTextAreaElement,
  type: FormatType,
  onContentChange: (content: string) => void,
) {
  replaceAndSelect(textarea, ...format(textarea, type), onContentChange);
}
