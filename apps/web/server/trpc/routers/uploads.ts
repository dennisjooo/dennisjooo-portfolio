import { GpsInputSchema, PlaceFromGpsOutputSchema } from "@/schemas/geo";
import { PresignRequestSchema, PresignResponseSchema } from "@/schemas/upload";
import { reversePlaceFromGps } from "@/server/geo/place-from-nominatim";
import { adminProcedure, router } from "@/server/trpc/init";
import { presignShotUpload } from "@/server/upload/shot-storage";

export const uploadsRouter = router({
  presign: adminProcedure
    .input(PresignRequestSchema)
    .output(PresignResponseSchema)
    .mutation(({ input }) => presignShotUpload(input)),

  placeFromGps: adminProcedure
    .input(GpsInputSchema)
    .output(PlaceFromGpsOutputSchema)
    .query(async ({ ctx, input }) => {
      // The place only prefills a form field, so a geocoder failure leaves it blank.
      try {
        return { place: await reversePlaceFromGps(input) };
      } catch (error) {
        ctx.log.warn({ err: error }, "reverse geocode failed");
        return { place: "" };
      }
    }),
});
