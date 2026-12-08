"use client";

import { m } from "@/components/motion";
import React from "react";

import {
  BLOGS_LIST_TABS,
  BLOGS_LIST_TAB_LABELS,
  type BlogsListTab,
} from "@/lib/constants/blogsList";

interface TabSwitcherProps {
  activeTab: BlogsListTab;
  onTabChange: (tab: BlogsListTab) => void;
}

export default function TabSwitcher({
  activeTab,
  onTabChange,
}: TabSwitcherProps) {
  return (
    <m.div className="mb-8 flex items-center gap-6 border-b border-border pb-4 md:gap-10">
      {BLOGS_LIST_TABS.map((tab, index) => (
        <m.button
          key={tab}
          onClick={() => onTabChange(tab)}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.15 }}
          className="group relative -my-2 flex items-baseline gap-2 py-2"
        >
          <span className="font-mono text-xs text-muted-foreground/70">
            0{index + 1}.
          </span>

          <span
            className={`font-serif text-lg transition-colors duration-200 md:text-xl ${
              activeTab === tab
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            } `}
          >
            {BLOGS_LIST_TAB_LABELS[tab]}
          </span>

          {activeTab === tab && (
            <div className="absolute right-0 -bottom-2 left-0 h-px bg-foreground" />
          )}
        </m.button>
      ))}
    </m.div>
  );
}
