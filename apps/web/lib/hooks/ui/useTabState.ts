import { parseAsStringLiteral, useQueryState } from "nuqs";
import { BLOGS_LIST_TABS, type BlogsListTab } from "@/lib/constants/blogsList";

const tabParser = parseAsStringLiteral(BLOGS_LIST_TABS).withDefault("blog");

export function useTabState() {
  const [activeTab, setActiveTab] = useQueryState("tab", tabParser);

  return {
    activeTab: activeTab as BlogsListTab,
    setActiveTab,
  };
}
