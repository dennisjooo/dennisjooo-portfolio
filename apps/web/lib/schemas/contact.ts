import { z } from "zod";
import { CONTACT_ICON_NAMES } from "@/lib/types/contacts";

export const contactCreateInput = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
  icon: z.enum(CONTACT_ICON_NAMES),
  order: z.number().int().optional(),
});

export const contactUpdateInput = contactCreateInput.partial().extend({
  id: z.string().uuid(),
});
