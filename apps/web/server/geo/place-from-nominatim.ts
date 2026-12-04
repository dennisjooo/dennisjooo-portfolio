import { GEOCODE_TIMEOUT_MS, SHOT_PLACE_MAX_LENGTH } from "@/config/limits";

export type NominatimAddress = {
  neighbourhood?: string;
  suburb?: string;
  hamlet?: string;
  village?: string;
  town?: string;
  city_district?: string;
  city?: string;
  municipality?: string;
  county?: string;
  state?: string;
  country?: string;
};

const NOMINATIM_REVERSE_URL = "https://nominatim.openstreetmap.org/reverse";

export function placeFromNominatimAddress(address: NominatimAddress): string {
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

export async function reversePlaceFromGps(
  gps: { latitude: number; longitude: number },
  fetchImpl: typeof fetch = fetch,
): Promise<string> {
  const url = new URL(NOMINATIM_REVERSE_URL);
  url.searchParams.set("lat", String(gps.latitude));
  url.searchParams.set("lon", String(gps.longitude));
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("zoom", "16");
  url.searchParams.set("addressdetails", "1");
  const response = await fetchImpl(url, {
    headers: {
      accept: "application/json",
      "user-agent": "shot-log/1.0",
    },
    signal: AbortSignal.timeout(GEOCODE_TIMEOUT_MS),
  });
  if (!response.ok) return "";
  const body: unknown = await response.json();
  const address = nominatimAddress(body);
  return placeFromNominatimAddress(address).slice(0, SHOT_PLACE_MAX_LENGTH);
}

function firstPresent(...values: (string | undefined)[]): string | undefined {
  for (const value of values) {
    const trimmed = value?.trim();
    if (trimmed) return trimmed;
  }
  return undefined;
}

function nominatimAddress(body: unknown): NominatimAddress {
  if (typeof body !== "object" || body === null) return {};
  const address = "address" in body ? body.address : undefined;
  if (typeof address !== "object" || address === null) return {};
  const record = address as Record<string, unknown>;
  return {
    neighbourhood: stringField(record.neighbourhood),
    suburb: stringField(record.suburb),
    hamlet: stringField(record.hamlet),
    village: stringField(record.village),
    town: stringField(record.town),
    city_district: stringField(record.city_district),
    city: stringField(record.city),
    municipality: stringField(record.municipality),
    county: stringField(record.county),
    state: stringField(record.state),
    country: stringField(record.country),
  };
}

function stringField(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}
