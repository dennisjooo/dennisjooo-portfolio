import { NextResponse } from "next/server";
import { withCacheHeaders } from "@/lib/constants/cache";
import { getSearchIndex } from "@/lib/data/searchIndex";

export async function GET() {
  const data = await getSearchIndex();
  return withCacheHeaders(
    NextResponse.json({
      success: true,
      data,
    }),
  );
}
