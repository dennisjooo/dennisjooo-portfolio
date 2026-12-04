"use client";

import { BlogsList } from "./BlogsList";
import { CertificationsList } from "./CertificationsList";
import TabSwitcher from "./TabSwitcher";
import { tabContentVariants } from "@/components/motion";
import { useTabState } from "./useTabState";
import { AnimatePresence, m } from "@/components/motion";
import { BlogsHero } from "./BlogsHero";
import type { BlogListItem } from "@/lib/types/blogList";
import type { Certification } from "@/lib/db/schema";
import type { Page } from "@/lib/types/pagination";
import { BLOGS_LIST_TABS } from "@/lib/constants/blogsList";

export function BlogsTabs({
  blogs,
  certifications,
}: {
  blogs: Page<BlogListItem>;
  certifications: Page<Certification>;
}) {
  const { activeTab, setActiveTab } = useTabState();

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
        tabs={BLOGS_LIST_TABS}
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
