import { z } from "zod";
import {
  ABOUT_SECTION_MAX,
  ABOUT_SECTION_MIN,
} from "@/lib/content/aboutContent";

export const aboutSectionSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  body: z.string(),
});

export const siteConfigUpdateInput = z
  .object({
    profileImageUrl: z.string().nullable().optional(),
    aboutSections: z
      .array(aboutSectionSchema)
      .min(ABOUT_SECTION_MIN)
      .max(ABOUT_SECTION_MAX)
      .optional(),
  })
  .refine(
    (value) =>
      value.profileImageUrl !== undefined || value.aboutSections !== undefined,
    { message: "No valid fields to update" },
  );
