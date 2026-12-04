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

export const IdempotencyKeySchema = z
  .uuid()
  .describe("Client-generated key that makes a create safe to retry.");

function listInputShape(defaultPageSize: number) {
  return {
    cursor: ShotCursorSchema.optional(),
    limit: z
      .number()
      .int()
      .min(1)
      .transform((limit) => Math.min(limit, MAX_PAGE_SIZE))
      .default(defaultPageSize)
      .describe(`Page size. Values above ${MAX_PAGE_SIZE} are clamped.`),
  };
}

const CURSOR_SORT_MISMATCH = {
  message: "Cursor belongs to a different sort.",
  path: ["cursor"],
};

export const ShotListInputSchema = z
  .strictObject({
    ...listInputShape(DEFAULT_PAGE_SIZE),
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

export const ADMIN_STATUS_FILTERS = ["all", ...RECORD_STATUSES] as const;
export type AdminStatusFilter = (typeof ADMIN_STATUS_FILTERS)[number];

export const AdminShotListInputSchema = z.strictObject({
  q: z
    .string()
    .trim()
    .max(SHOT_TITLE_MAX_LENGTH)
    .optional()
    .describe("Matches part of the title or place."),
  page: z.number().int().min(1).default(1).describe("1-based page number."),
  limit: z
    .number()
    .int()
    .min(1)
    .transform((limit) => Math.min(limit, MAX_PAGE_SIZE))
    .default(ADMIN_PAGE_SIZE)
    .describe(`Page size. Values above ${MAX_PAGE_SIZE} are clamped.`),
  status: z
    .enum(ADMIN_STATUS_FILTERS)
    .default("all")
    .describe("Which recordStatus to list. all includes Deactive."),
  sort: z
    .enum(SHOT_SORT_KEYS)
    .default(DEFAULT_SHOT_SORT.key)
    .describe("Column to order by. Ties break on id."),
  direction: z
    .enum(SORT_DIRECTIONS)
    .default(DEFAULT_SHOT_SORT.direction)
    .describe("asc or desc."),
});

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
    limit: z.number().int().min(1).optional(),
    cursor: z
      .string()
      .regex(/^[1-9]\d{0,5}$/)
      .nullish(),
    sortBy: z.string().nullish(),
    sortOrder: z.enum(SORT_DIRECTIONS).nullish(),
    q: z.string().optional(),
    status: z.enum(RECORD_STATUSES).optional(),
  })
  .transform((input): z.input<typeof AdminShotListInputSchema> => ({
    page: Number(input.cursor ?? 1),
    limit: input.limit,
    q: input.q,
    status: input.status,
    sort: ADMIN_COLUMN_SORTS[input.sortBy ?? ""],
    direction: input.sortOrder ?? undefined,
  }))
  .pipe(AdminShotListInputSchema);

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
/** Stored content: title and takenAt are always filled in. */
export type ShotContent = Omit<ShotContentInput, "title" | "takenAt"> & {
  title: string;
  takenAt: Date;
};
export type ShotUpdateInput = z.output<typeof ShotUpdateSchema>;
export type ShotListInput = z.output<typeof ShotListInputSchema>;
export type AdminShotListInput = z.output<typeof AdminShotListInputSchema>;
