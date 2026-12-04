import { z } from "zod";
import { CONTACT_ICON_NAMES } from "@/lib/types/contacts";
import { cursorListInput } from "./cursor";

export const contactCreateInput = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
  icon: z.enum(CONTACT_ICON_NAMES),
  order: z.number().int().optional(),
});

export const contactUpdateInput = contactCreateInput.partial().extend({
  id: z.string().uuid(),
});

export const contactIdInput = z.object({
  id: z.string().uuid(),
});

export const contactAdminListInput = cursorListInput;
