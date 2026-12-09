import { z } from "zod";
import { RECORD_STATUSES } from "@/schemas/shot";

// Response shapes. Dates are ISO strings so the wire format is plain JSON, and only listed
// fields survive the output parse, so audit subjects cannot leak.

export const ShotPublicDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  place: z.string(),
  takenAt: z.iso.datetime(),
  notes: z.string().optional(),
  imageUrl: z.string(),
  thumbUrl: z.string(),
  createDate: z.iso.datetime(),
});

export const ShotAdminDtoSchema = ShotPublicDtoSchema.extend({
  isKept: z.boolean(),
  recordStatus: z.enum(RECORD_STATUSES),
  changeNo: z.number().int(),
  changeDate: z.iso.datetime(),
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
export type ShotAdminDto = z.infer<typeof ShotAdminDtoSchema>;

export type ShotIndexEntry = Pick<
  ShotPublicDto,
  "id" | "title" | "place" | "takenAt"
> & { notes: string };
