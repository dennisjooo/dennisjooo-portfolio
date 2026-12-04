import { GpsInputSchema, PlaceFromGpsOutputSchema } from "@/schemas/geo";
import { PresignRequestSchema, PresignResponseSchema } from "@/schemas/upload";
import { reversePlaceFromGps } from "@/server/geo/place-from-nominatim";
import { appError } from "@/server/trpc/errors";
import { adminProcedure, router } from "@/server/trpc/init";

export const uploadsRouter = router({
  presign: adminProcedure
    .input(PresignRequestSchema)
    .output(PresignResponseSchema)
    .mutation(async ({ ctx, input }) => {
      const result = await ctx.upload.presign(input);
      if (!result.ok) throw appError(result.code);
      return result.data;
    }),

  placeFromGps: adminProcedure
    .input(GpsInputSchema)
    .output(PlaceFromGpsOutputSchema)
    .query(async ({ input }) => {
      try {
        return { place: await reversePlaceFromGps(input) };
      } catch {
        return { place: "" };
      }
    }),
});
