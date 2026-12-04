import { z } from "zod";

export const reorderItemSchema = z.object({
  id: z.string().uuid(),
  order: z.number().int(),
});

export const reorderInput = z.object({
  items: z.array(reorderItemSchema).min(1),
});
