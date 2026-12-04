import { z } from "zod";
import { SHOT_PLACE_MAX_LENGTH } from "@/config/limits";

export const GpsInputSchema = z.object({
  latitude: z.number().gte(-90).lte(90),
  longitude: z.number().gte(-180).lte(180),
});

export const PlaceFromGpsOutputSchema = z.object({
  place: z.string().max(SHOT_PLACE_MAX_LENGTH),
});
