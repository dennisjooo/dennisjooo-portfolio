import { GpsInputSchema, PlaceFromGpsOutputSchema } from "@/schemas/geo";
import { PresignRequestSchema, PresignResponseSchema } from "@/schemas/upload";
import { reversePlaceFromGps } from "@/server/geo/place-from-nominatim";
import { createTRPCRouter, shotProcedure } from "@/lib/trpc/init";
import { logger } from "@/server/logging/logger";
import { resolveRequestId } from "@/server/logging/request-id";
import { presignShotUpload } from "@/server/upload/shot-storage";

export const uploadsRouter = createTRPCRouter({
  presign: shotProcedure
    .input(PresignRequestSchema)
    .output(PresignResponseSchema)
    .mutation(({ input }) => presignShotUpload(input)),

  placeFromGps: shotProcedure
    .input(GpsInputSchema)
    .output(PlaceFromGpsOutputSchema)
    .query(async ({ ctx, input }) => {
      // The place only prefills a form field, so a geocoder failure leaves it blank.
      try {
        return { place: await reversePlaceFromGps(input) };
      } catch (error) {
        const requestId = resolveRequestId(ctx.headers);
        logger.warn({ requestId, err: error }, "reverse geocode failed");
        return { place: "" };
      }
    }),
});
