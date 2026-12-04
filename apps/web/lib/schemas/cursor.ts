import { z } from "zod";

export const sortOrderSchema = z.enum(["asc", "desc"]);

export const cursorListInput = z.object({
  limit: z.number().int().min(1).max(100).default(10),
  cursor: z.string().nullish(),
  sortBy: z.string().nullish(),
  sortOrder: sortOrderSchema.nullish(),
});
