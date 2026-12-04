import { z } from "zod";
import { cursorListInput } from "./cursor";

export const certificationCreateInput = z.object({
  title: z.string().min(1),
  issuer: z.string().min(1),
  date: z.string().min(1),
  description: z.string().min(1),
  link: z.string().min(1),
});

export const certificationUpdateInput = certificationCreateInput
  .partial()
  .extend({
    id: z.string().uuid(),
  });

export const certificationIdInput = z.object({
  id: z.string().uuid(),
});

export const certificationAdminListInput = cursorListInput;
