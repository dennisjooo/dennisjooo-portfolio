import { z } from "zod";
import { RECORD_STATUSES } from "@/schemas/shot";

// Response shapes. Dates are ISO strings so the wire format is plain JSON, and only listed
// fields survive the output parse, so _id, __v, and audit subjects cannot leak.

export const ShotPublicDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  place: z.string(),
  takenAt: z.iso.datetime(),
  notes: z.string().optional(),
  imageUrl: z.string(),
  thumbUrl: z.string(),
});

export const ShotPublicDetailDtoSchema = ShotPublicDtoSchema.extend({
  createDate: z.iso.datetime(),
});

export const ShotNeighborsDtoSchema = z.object({
  previous: ShotPublicDtoSchema.nullable(),
  next: ShotPublicDtoSchema.nullable(),
});

export const ShotAdminDtoSchema = ShotPublicDetailDtoSchema.extend({
  isKept: z.boolean(),
  recordStatus: z.enum(RECORD_STATUSES),
  changeNo: z.number().int(),
  changeDate: z.iso.datetime(),
});

export const ShotPublicPageSchema = z.object({
  items: z.array(ShotPublicDtoSchema),
  nextCursor: z.string().nullable(),
});

export const ShotAdminPageSchema = z.object({
  items: z.array(ShotAdminDtoSchema),
  pagination: z.object({
    limit: z.number().int(),
    total: z.number().int(),
    nextCursor: z.string().nullable(),
    hasMore: z.boolean(),
  }),
});

export type ShotPublicDto = z.infer<typeof ShotPublicDtoSchema>;
export type ShotPublicDetailDto = z.infer<typeof ShotPublicDetailDtoSchema>;
export type ShotAdminDto = z.infer<typeof ShotAdminDtoSchema>;
export type ShotPublicPage = z.infer<typeof ShotPublicPageSchema>;
