import { useCallback } from "react";
import {
  applyFormatting,
  replaceAndSelect,
  type FormatType,
} from "./markdownFormatting";

const SHORTCUTS: Record<string, FormatType> = {
  b: "bold",
  i: "italic",
  k: "link",
};

const INDENT = "  ";

export function useMarkdownEditorKeyboard(
  onContentChange: (content: string) => void,
) {
  return useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      const textarea = e.currentTarget;
      const { selectionStart: start, selectionEnd: end, value } = textarea;

      if (e.key === "Tab") {
        e.preventDefault();
        if (!e.shiftKey) {
          replaceAndSelect(
            textarea,
            value.slice(0, start) + INDENT + value.slice(end),
            start + INDENT.length,
            start + INDENT.length,
            onContentChange,
          );
          return;
        }
        const lineStart = value.lastIndexOf("\n", start - 1) + 1;
        const removed = /^ {0,2}/.exec(value.slice(lineStart))![0].length;
        if (!removed) return;
        replaceAndSelect(
          textarea,
          value.slice(0, lineStart) + value.slice(lineStart + removed),
          start - removed,
          end - removed,
          onContentChange,
        );
        return;
      }

      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const key = e.key.toLowerCase();
      const type = e.shiftKey && key === "k" ? "codeBlock" : SHORTCUTS[key];
      if (!type) return;
      e.preventDefault();
      applyFormatting(textarea, type, onContentChange);
    },
    [onContentChange],
  );
}
