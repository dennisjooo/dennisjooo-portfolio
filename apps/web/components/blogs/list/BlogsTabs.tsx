"use client";

import { BlogsList } from "./BlogsList";
import { CertificationsList } from "./CertificationsList";
import TabSwitcher from "./TabSwitcher";
import { tabContentVariants } from "@/components/motion";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { AnimatePresence, m } from "@/components/motion";
import { BlogsHero } from "./BlogsHero";
import type { BlogListItem } from "@/lib/types/blogList";
import type { Certification } from "@/lib/db/schema";
import type { Page } from "@/lib/types/pagination";
import { BLOGS_LIST_TABS } from "@/lib/constants/blogsList";

const tabParser = parseAsStringLiteral(BLOGS_LIST_TABS).withDefault("blog");

export function BlogsTabs({
  blogs,
  certifications,
}: {
  blogs: Page<BlogListItem>;
  certifications: Page<Certification>;
}) {
  const [activeTab, setActiveTab] = useQueryState("tab", tabParser);

  return (
    <>
      <BlogsHero
        activeTab={activeTab}
        meta={
          activeTab === "blog"
            ? `${blogs.pagination.total} posts`
            : `${certifications.pagination.total} certifications`
        }
      />

      <TabSwitcher
        activeTab={activeTab}
        onTabChange={(tab) => {
          void setActiveTab(tab);
        }}
      />

      <div className="mt-8 min-h-[50vh] w-full">
        <AnimatePresence mode="wait" initial={false}>
          {activeTab === "blog" ? (
            <m.div key="blog" {...tabContentVariants}>
              <BlogsList firstPage={blogs} />
            </m.div>
          ) : (
            <m.div key="certifications" {...tabContentVariants}>
              <CertificationsList firstPage={certifications} />
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
