import { z } from "zod";
import { GEOCODE_TIMEOUT_MS, SHOT_PLACE_MAX_LENGTH } from "@/config/limits";

const text = z.string().optional().catch(undefined);

const ResponseSchema = z.object({
  address: z.object({
    neighbourhood: text,
    suburb: text,
    hamlet: text,
    village: text,
    town: text,
    city_district: text,
    city: text,
    municipality: text,
    county: text,
    state: text,
    country: text,
  }),
});

type NominatimAddress = z.infer<typeof ResponseSchema>["address"];

const NOMINATIM_REVERSE_URL = "https://nominatim.openstreetmap.org/reverse";

function placeFromNominatimAddress(address: NominatimAddress): string {
  const locality = firstPresent(
    address.neighbourhood,
    address.suburb,
    address.hamlet,
    address.city_district,
  );
  const city = firstPresent(
    address.city,
    address.town,
    address.village,
    address.municipality,
  );
  const country = firstPresent(address.country);
  if (locality && city && locality !== city) return `${locality}, ${city}`;
  if (city && country && city !== country) return `${city}, ${country}`;
  return (
    firstPresent(locality, city, country, address.county, address.state) ?? ""
  );
}

export async function reversePlaceFromGps(gps: {
  latitude: number;
  longitude: number;
}): Promise<string> {
  const url = new URL(NOMINATIM_REVERSE_URL);
  url.searchParams.set("lat", String(gps.latitude));
  url.searchParams.set("lon", String(gps.longitude));
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("zoom", "16");
  url.searchParams.set("addressdetails", "1");
  const response = await fetch(url, {
    headers: {
      accept: "application/json",
      "user-agent": "shot-log/1.0",
    },
    signal: AbortSignal.timeout(GEOCODE_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Nominatim returned ${response.status}`);
  const body = ResponseSchema.safeParse(await response.json());
  const address = body.success ? body.data.address : {};
  return placeFromNominatimAddress(address).slice(0, SHOT_PLACE_MAX_LENGTH);
}

function firstPresent(...values: (string | undefined)[]): string | undefined {
  for (const value of values) {
    const trimmed = value?.trim();
    if (trimmed) return trimmed;
  }
  return undefined;
}
