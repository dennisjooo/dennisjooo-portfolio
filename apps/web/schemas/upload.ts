import { z } from "zod";
import { ALLOWED_IMAGE_MIME_TYPES, MAX_IMAGE_BYTES } from "@/config/limits";

export const ObjectPartSchema = z.object({
  contentType: z.enum(ALLOWED_IMAGE_MIME_TYPES),
  byteLength: z.number().int().positive().max(MAX_IMAGE_BYTES),
});

export const PresignRequestSchema = z.object({
  image: ObjectPartSchema,
  thumb: ObjectPartSchema,
});

export const PresignedPutSchema = z.object({
  uploadUrl: z.url(),
  publicUrl: z.url(),
  headers: z.object({
    "content-type": z.string(),
    "content-length": z.string(),
  }),
});

export const PresignResponseSchema = z.object({
  image: PresignedPutSchema,
  thumb: PresignedPutSchema,
});

export type PresignRequest = z.infer<typeof PresignRequestSchema>;
export type PresignResponse = z.infer<typeof PresignResponseSchema>;
export type PresignedPut = z.infer<typeof PresignedPutSchema>;
