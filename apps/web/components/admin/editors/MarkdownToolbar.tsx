"use client";

import {
  LinkIcon,
  CodeBracketIcon,
  ListBulletIcon,
  HashtagIcon,
  ChatBubbleBottomCenterTextIcon,
  Bars3BottomLeftIcon,
  MinusIcon,
} from "@heroicons/react/24/outline";
import { applyFormatting, type FormatType } from "./markdownFormatting";

const toolbarBtnClass =
  "px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground rounded-md transition-colors hover:bg-background/50";

const iconClass = "w-3.5 h-3.5";

const BUTTONS: { type: FormatType; title: string; icon: React.ReactNode }[] = [
  {
    type: "bold",
    title: "Bold (Ctrl+B)",
    icon: <span className="text-xs font-bold">B</span>,
  },
  {
    type: "italic",
    title: "Italic (Ctrl+I)",
    icon: <span className="text-xs italic">I</span>,
  },
  {
    type: "heading",
    title: "Heading",
    icon: <HashtagIcon className={iconClass} />,
  },
  {
    type: "link",
    title: "Link (Ctrl+K)",
    icon: <LinkIcon className={iconClass} />,
  },
  {
    type: "code",
    title: "Inline Code",
    icon: <CodeBracketIcon className={iconClass} />,
  },
  {
    type: "codeBlock",
    title: "Code Block (Ctrl+Shift+K)",
    icon: (
      <>
        <CodeBracketIcon className={iconClass} />
        <span className="text-[10px]">{"{}"}</span>
      </>
    ),
  },
  {
    type: "unorderedList",
    title: "Unordered List",
    icon: <ListBulletIcon className={iconClass} />,
  },
  {
    type: "orderedList",
    title: "Ordered List",
    icon: <Bars3BottomLeftIcon className={iconClass} />,
  },
  {
    type: "blockquote",
    title: "Blockquote",
    icon: <ChatBubbleBottomCenterTextIcon className={iconClass} />,
  },
  {
    type: "horizontalRule",
    title: "Horizontal Rule",
    icon: <MinusIcon className={iconClass} />,
  },
];

export function MarkdownToolbar({
  textareaRef,
  onContentChange,
}: {
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  onContentChange: (content: string) => void;
}) {
  return (
    <div className="mb-2 flex items-center gap-1 overflow-x-auto rounded-lg border border-border bg-muted/30 p-0.5">
      {BUTTONS.map(({ type, title, icon }) => (
        <button
          key={type}
          type="button"
          title={title}
          onClick={() => {
            if (textareaRef.current) {
              applyFormatting(textareaRef.current, type, onContentChange);
            }
          }}
          className={toolbarBtnClass}
        >
          {icon}
        </button>
      ))}
    </div>
  );
}
