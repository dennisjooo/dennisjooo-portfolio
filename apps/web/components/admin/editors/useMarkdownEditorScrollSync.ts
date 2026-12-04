import { useRef, type RefObject } from "react";

export function useMarkdownEditorScrollSync(
  textareaRef: RefObject<HTMLTextAreaElement | null>,
  previewRef: RefObject<HTMLDivElement | null>,
) {
  // Setting one pane's position fires its scroll event, which must not echo back.
  const syncing = useRef(false);

  const sync = (from: HTMLElement | null, to: HTMLElement | null) => {
    if (syncing.current || !from || !to) return;
    syncing.current = true;
    const ratio = from.scrollTop / (from.scrollHeight - from.clientHeight || 1);
    to.scrollTop = ratio * (to.scrollHeight - to.clientHeight);
    requestAnimationFrame(() => {
      syncing.current = false;
    });
  };

  return {
    handleEditorScroll: () => sync(textareaRef.current, previewRef.current),
    handlePreviewScroll: () => sync(previewRef.current, textareaRef.current),
  };
}
