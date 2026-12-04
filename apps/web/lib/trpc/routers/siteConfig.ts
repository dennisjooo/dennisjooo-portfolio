import { eq } from "drizzle-orm";
import { db, siteConfig } from "@/lib/db";
import {
  defaultAboutContent,
  type AboutContent,
} from "@/lib/content/aboutContent";
import { DEFAULT_PROFILE_IMAGE } from "@/lib/constants/site";
import { siteConfigUpdateInput } from "@/lib/schemas/siteConfig";
import { createTRPCRouter, protectedProcedure } from "../init";
import { revalidateContent } from "../revalidate";

function hasAboutSections(
  sections: AboutContent | null | undefined,
): sections is AboutContent {
  return Array.isArray(sections) && sections.length > 0;
}

async function getOrCreateSiteConfig() {
  const [config] = await db.select().from(siteConfig).limit(1);
  if (!config) {
    const [created] = await db
      .insert(siteConfig)
      .values({
        profileImageUrl: DEFAULT_PROFILE_IMAGE,
        aboutSections: defaultAboutContent,
      })
      .returning();
    return created;
  }

  if (!hasAboutSections(config.aboutSections)) {
    const [seeded] = await db
      .update(siteConfig)
      .set({ aboutSections: defaultAboutContent, updatedAt: new Date() })
      .where(eq(siteConfig.id, config.id))
      .returning();
    return seeded;
  }

  return config;
}

export const siteConfigRouter = createTRPCRouter({
  get: protectedProcedure.query(async () => {
    return getOrCreateSiteConfig();
  }),

  update: protectedProcedure
    .input(siteConfigUpdateInput)
    .mutation(async ({ input }) => {
      const existing = await getOrCreateSiteConfig();
      const [config] = await db
        .update(siteConfig)
        .set({
          ...input,
          updatedAt: new Date(),
        })
        .where(eq(siteConfig.id, existing.id))
        .returning();
      revalidateContent();
      return config;
    }),
});
