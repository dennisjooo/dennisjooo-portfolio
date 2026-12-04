import { z } from "zod";
import {
  SHOT_CURSOR_MAX_LENGTH,
  SHOT_PLACE_MAX_LENGTH,
  SHOT_TITLE_MAX_LENGTH,
} from "@/config/limits";
import { RECORD_STATUSES } from "@/schemas/record-status";
import {
  SHOT_SORT_KEYS,
  SORT_DIRECTIONS,
  type ShotSort,
  type ShotSortKey,
} from "@/schemas/shot-sort";

export const OBJECT_ID_PATTERN = /^[a-f0-9]{24}$/;

export type ShotSortValue = Date | string | boolean;

/** Where the previous page ended: the sorted column's value, then the id that breaks ties. */
export type ShotCursorPosition = {
  value: ShotSortValue;
  id: string;
};

export type ShotCursor = {
  sort: ShotSort;
  position: ShotCursorPosition;
};

const CursorPayloadSchema = z.strictObject({
  s: z.enum(SHOT_SORT_KEYS),
  d: z.enum(SORT_DIRECTIONS),
  v: z.unknown(),
  i: z.string().regex(OBJECT_ID_PATTERN),
});

const CURSOR_VALUE_SCHEMAS = {
  date: z.iso.datetime().transform((value) => new Date(value)),
  added: z.iso.datetime().transform((value) => new Date(value)),
  title: z.string().max(SHOT_TITLE_MAX_LENGTH),
  place: z.string().max(SHOT_PLACE_MAX_LENGTH),
  status: z.enum(RECORD_STATUSES),
  kept: z.boolean(),
  // Names have no stored limit; SHOT_CURSOR_MAX_LENGTH bounds the whole cursor.
} satisfies Record<ShotSortKey, z.ZodType<ShotSortValue>>;

// Titles and places can be any Unicode, and btoa only takes Latin-1, so go through UTF-8 bytes.
function toBase64Url(text: string): string {
  const binary = String.fromCharCode(...new TextEncoder().encode(text));
  return btoa(binary)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

function fromBase64Url(encoded: string): string {
  const binary = atob(encoded.replaceAll("-", "+").replaceAll("_", "/"));
  return new TextDecoder("utf-8", { fatal: true }).decode(
    Uint8Array.from(binary, (char) => char.charCodeAt(0)),
  );
}

// base64url over JSON so the client treats it as opaque and it survives a query string.
export function encodeShotCursor({ sort, position }: ShotCursor): string {
  const { value, id } = position;
  return toBase64Url(
    JSON.stringify({
      s: sort.key,
      d: sort.direction,
      v: value instanceof Date ? value.toISOString() : value,
      i: id,
    }),
  );
}

function decodeShotCursor(cursor: string): ShotCursor | null {
  try {
    const json: unknown = JSON.parse(fromBase64Url(cursor));
    const payload = CursorPayloadSchema.safeParse(json);
    if (!payload.success) return null;
    const { s, d, v, i } = payload.data;
    const value = CURSOR_VALUE_SCHEMAS[s].safeParse(v);
    if (!value.success) return null;
    return {
      sort: { key: s, direction: d },
      position: { value: value.data, id: i },
    };
  } catch {
    return null;
  }
}

export const ShotCursorSchema = z
  .string()
  .max(SHOT_CURSOR_MAX_LENGTH)
  .transform((cursor, ctx) => {
    const decoded = decodeShotCursor(cursor);
    if (!decoded) {
      ctx.addIssue({ code: "custom", message: "Cursor is not valid." });
      return z.NEVER;
    }
    return decoded;
  })
  .describe("Opaque cursor returned by the previous page.");
