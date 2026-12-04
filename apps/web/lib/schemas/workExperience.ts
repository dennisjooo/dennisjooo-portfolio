import { z } from "zod";
import { cursorListInput } from "./cursor";

export const workExperienceCreateInput = z.object({
  title: z.string().min(1),
  company: z.string().min(1),
  date: z.string().min(1),
  imageSrc: z.string().min(1),
  responsibilities: z.array(z.string()).default([]),
  order: z.number().int().optional(),
});

export const workExperienceUpdateInput = workExperienceCreateInput
  .partial()
  .extend({
    id: z.string().uuid(),
  });

export const workExperienceIdInput = z.object({
  id: z.string().uuid(),
});

export const workExperienceAdminListInput = cursorListInput;
