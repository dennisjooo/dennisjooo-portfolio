import { getSearchIndex } from "@/lib/data/searchIndex";
import { createTRPCRouter, publicProcedure } from "../init";

export const searchIndexRouter = createTRPCRouter({
  get: publicProcedure.query(async () => {
    return getSearchIndex();
  }),
});
