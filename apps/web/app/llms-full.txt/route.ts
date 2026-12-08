import { SITE_DESCRIPTION } from "@/lib/constants/site";
import { getSiteManifestData } from "@/lib/data/siteManifest";
import { buildLlmsFullTxt } from "@/lib/site-manifest/generate";
import { textResponse } from "@/lib/site-manifest/response";

export const revalidate = 3600;

export async function GET() {
  const data = await getSiteManifestData();
  return textResponse(buildLlmsFullTxt(data, SITE_DESCRIPTION), "text/plain");
}
