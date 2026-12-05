export type BlogsListTab = "blog" | "certifications";

export const BLOGS_LIST_TABS: BlogsListTab[] = ["blog", "certifications"];

export const BLOGS_LIST_TAB_LABELS: Record<BlogsListTab, string> = {
  blog: "Blogs",
  certifications: "Certifications",
};

export const PUBLIC_LIST_PAGE_SIZE = 9;

export const FEATURED_POST_COUNT = 3;
