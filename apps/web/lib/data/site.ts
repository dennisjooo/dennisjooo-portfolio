import "server-only";
import { db, siteConfig, workExperiences, contacts } from "@/lib/db";
import { CACHE_TAGS } from "@/lib/constants/cache";
import { resolveContactLinks } from "@/lib/content/defaultContactLinks";
import { cachedRead } from "@/lib/data/cached";
import type { TimelineItemData } from "@/lib/types/workExperience";
import type { ContactLinkData } from "@/lib/types/contacts";
import {
  contactsOrderBy,
  toContactLink,
  toTimelineItem,
  workExperienceOrderBy,
} from "@/lib/db/siteQueries";

export const getSiteConfig = cachedRead(
  async () => {
    const [config] = await db.select().from(siteConfig).limit(1);
    return config ?? null;
  },
  { key: CACHE_TAGS.siteConfig, tags: [CACHE_TAGS.siteConfig] },
  () => null,
);

export const getWorkExperience = cachedRead(
  async (): Promise<TimelineItemData[]> => {
    const experiences = await db
      .select()
      .from(workExperiences)
      .orderBy(...workExperienceOrderBy());
    return experiences.map(toTimelineItem);
  },
  { key: CACHE_TAGS.workExperience, tags: [CACHE_TAGS.workExperience] },
  () => [],
);

export const getContacts = cachedRead(
  async (): Promise<ContactLinkData[]> => {
    const items = await db
      .select()
      .from(contacts)
      .orderBy(...contactsOrderBy());
    return resolveContactLinks(items.map(toContactLink));
  },
  { key: CACHE_TAGS.contacts, tags: [CACHE_TAGS.contacts] },
  () => resolveContactLinks([]),
);
