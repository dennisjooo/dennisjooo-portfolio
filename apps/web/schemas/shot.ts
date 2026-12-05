import { z } from "zod";
import {
  ADMIN_PAGE_SIZE,
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  SHOT_NOTES_MAX_LENGTH,
  SHOT_PLACE_MAX_LENGTH,
  SHOT_TITLE_MAX_LENGTH,
  SHOT_URL_MAX_LENGTH,
} from "@/config/limits";
import { RECORD_STATUSES } from "@/schemas/record-status";
import { OBJECT_ID_PATTERN, ShotCursorSchema } from "@/schemas/shot-cursor";
import {
  DEFAULT_SHOT_SORT,
  GALLERY_SORT_KEYS,
  isSameSort,
  SHOT_SORT_KEYS,
  SORT_DIRECTIONS,
} from "@/schemas/shot-sort";

export { RECORD_STATUSES, type RecordStatus } from "@/schemas/record-status";

export const ShotIdSchema = z
  .string()
  .regex(OBJECT_ID_PATTERN, "Shot id is not valid.")
  .describe("Shot id.");

const ImageUrlSchema = z
  .url({ protocol: /^https?$/, error: "Enter a full http or https URL." })
  .max(SHOT_URL_MAX_LENGTH);

export const ImageSha256Schema = z
  .string()
  .regex(/^[a-f0-9]{64}$/, "Photo checksum is not valid.")
  .describe("SHA-256 of the original photo, lowercase hex.");

const shotContentShape = {
  title: z
    .string()
    .trim()
    .max(SHOT_TITLE_MAX_LENGTH)
    .transform((title) => title || undefined)
    .optional()
    .describe("Short title. Blank becomes Untitled and the create date."),
  place: z
    .string()
    .trim()
    .max(SHOT_PLACE_MAX_LENGTH)
    .default("")
    .describe("Where the shot was taken. Blank when not given."),
  takenAt: z
    .preprocess(
      (value) => (value === "" || value === null ? undefined : value),
      z.coerce.date({ error: "Pick a valid date." }).optional(),
    )
    .describe("When the shot was taken. Blank becomes the create day."),
  notes: z
    .string()
    .trim()
    .max(SHOT_NOTES_MAX_LENGTH)
    .transform((notes) => notes || undefined)
    .optional()
    .describe("Notes. Shown on the shot page and in admin."),
  isKept: z.boolean().describe("Whether the shot is a keeper."),
  imageUrl: ImageUrlSchema.describe("Full-size image URL."),
  thumbUrl: ImageUrlSchema.describe("Thumbnail image URL."),
  imageSha256: ImageSha256Schema.optional().describe(
    "SHA-256 of the original photo. Unique across shots when set.",
  ),
};

// Strict objects: audit fields and recordStatus are rejected, not silently dropped.
export const ShotCreateSchema = z.strictObject(shotContentShape);

export const ShotUpdateSchema = z.strictObject({
  ...shotContentShape,
  changeNo: z
    .number()
    .int()
    .min(1)
    .describe("changeNo the client last saw. A mismatch is a conflict."),
});

export const ShotCreateRequestSchema = ShotCreateSchema.extend({
  idempotencyKey: z
    .uuid()
    .describe("Client-generated key that makes a create safe to retry."),
});

export const PHOTO_DUPLICATE_MESSAGE = "This photo is already in the log.";

function pageLimit(defaultPageSize: number) {
  return z
    .number()
    .int()
    .min(1)
    .transform((limit) => Math.min(limit, MAX_PAGE_SIZE))
    .default(defaultPageSize)
    .describe(`Page size. Values above ${MAX_PAGE_SIZE} are clamped.`);
}

const CURSOR_SORT_MISMATCH = {
  message: "Cursor belongs to a different sort.",
  path: ["cursor"],
};

export const ShotListInputSchema = z
  .strictObject({
    cursor: ShotCursorSchema.optional(),
    limit: pageLimit(DEFAULT_PAGE_SIZE),
    sort: z
      .enum(GALLERY_SORT_KEYS)
      .default(DEFAULT_SHOT_SORT.key)
      .describe("Column to order by. Ties break on id."),
    direction: z
      .enum(SORT_DIRECTIONS)
      .default(DEFAULT_SHOT_SORT.direction)
      .describe("asc or desc."),
  })
  .refine(
    (input) =>
      !input.cursor ||
      isSameSort(input.cursor.sort, {
        key: input.sort,
        direction: input.direction,
      }),
    CURSOR_SORT_MISMATCH,
  );

const ADMIN_COLUMN_SORTS: Record<string, (typeof SHOT_SORT_KEYS)[number]> = {
  title: "title",
  place: "place",
  takenAt: "date",
  createDate: "added",
  recordStatus: "status",
  isKept: "kept",
};

/** The admin table's list contract. Its cursor is the page number. */
export const AdminShotTableInputSchema = z
  .object({
    limit: pageLimit(ADMIN_PAGE_SIZE),
    cursor: z
      .string()
      .regex(/^[1-9]\d{0,5}$/)
      .nullish(),
    sortBy: z.string().nullish(),
    sortOrder: z.enum(SORT_DIRECTIONS).nullish(),
    q: z.string().trim().max(SHOT_TITLE_MAX_LENGTH).optional(),
    status: z.enum(RECORD_STATUSES).optional(),
  })
  .transform((input) => ({
    page: Number(input.cursor ?? 1),
    limit: input.limit,
    search: input.q || undefined,
    recordStatus: input.status,
    sort: {
      key: ADMIN_COLUMN_SORTS[input.sortBy ?? ""] ?? DEFAULT_SHOT_SORT.key,
      direction: input.sortOrder ?? DEFAULT_SHOT_SORT.direction,
    },
  }));

export const ShotByIdInputSchema = z.strictObject({ id: ShotIdSchema });

export const ShotNeighborsInputSchema = z.strictObject({
  id: ShotIdSchema,
  sort: z
    .enum(GALLERY_SORT_KEYS)
    .default(DEFAULT_SHOT_SORT.key)
    .describe("Gallery order the visitor came from."),
  direction: z
    .enum(SORT_DIRECTIONS)
    .default(DEFAULT_SHOT_SORT.direction)
    .describe("asc or desc."),
});

export const ShotSetKeptInputSchema = z.strictObject({
  id: ShotIdSchema,
  isKept: z.boolean().describe("Whether the shot is a keeper."),
});

export const ShotUpdateRequestSchema = z.strictObject({
  id: ShotIdSchema,
  shot: ShotUpdateSchema,
});

export type ShotContentInput = z.output<typeof ShotCreateSchema>;
export type ShotContent = Omit<ShotContentInput, "title" | "takenAt"> & {
  title: string;
  takenAt: Date;
};
export type ShotUpdateInput = z.output<typeof ShotUpdateSchema>;
export type ShotListInput = z.output<typeof ShotListInputSchema>;
