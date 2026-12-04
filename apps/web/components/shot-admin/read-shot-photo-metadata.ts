import { SHOT_PLACE_MAX_LENGTH } from "@/config/limits";

export type ShotPhotoGps = {
  latitude: number;
  longitude: number;
};

export type ShotPhotoMetadata = {
  takenAt?: string;
  place?: string;
  gps?: ShotPhotoGps;
};

const EXIF_HEADER = new TextEncoder().encode("Exif\0\0");
const TIFF_LE = 0x4949;
const TIFF_BE = 0x4d4d;
const TYPE_ASCII = 2;
const TYPE_SHORT = 3;
const TYPE_LONG = 4;
const TYPE_RATIONAL = 5;
const TAG_DATETIME = 0x0132;
const TAG_GPS_IFD = 0x8825;
const TAG_EXIF_IFD = 0x8769;
const TAG_DATETIME_ORIGINAL = 0x9003;
const TAG_DATETIME_DIGITIZED = 0x9004;
const TAG_GPS_LAT_REF = 0x0001;
const TAG_GPS_LAT = 0x0002;
const TAG_GPS_LON_REF = 0x0003;
const TAG_GPS_LON = 0x0004;

export function emptyPhotoMetadataUpdates(
  current: { takenAt: string; place: string },
  meta: { takenAt?: string; place?: string },
): { takenAt?: string; place?: string } {
  const updates: { takenAt?: string; place?: string } = {};
  if (meta.takenAt && isBlank(current.takenAt)) updates.takenAt = meta.takenAt;
  if (meta.place && isBlank(current.place)) updates.place = meta.place;
  return updates;
}

export async function readShotPhotoMetadata(
  source: ArrayBuffer | Uint8Array,
): Promise<ShotPhotoMetadata> {
  const bytes = source instanceof Uint8Array ? source : new Uint8Array(source);
  const exif = readExif(bytes);
  const xmp = readXmp(bytes);
  const takenAt = exif.takenAt ?? xmp.takenAt;
  const place = clipPlace(xmp.place);
  const gps = exif.gps;
  return {
    ...(takenAt ? { takenAt } : {}),
    ...(place ? { place } : {}),
    ...(gps ? { gps } : {}),
  };
}

function isBlank(value: string): boolean {
  return value.trim().length === 0;
}

function clipPlace(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, SHOT_PLACE_MAX_LENGTH);
}

function readExif(bytes: Uint8Array): {
  takenAt?: string;
  gps?: ShotPhotoGps;
} {
  const headerAt = indexOfBytes(bytes, EXIF_HEADER);
  if (headerAt < 0) return {};
  const tiffStart = headerAt + EXIF_HEADER.length;
  if (tiffStart + 8 > bytes.length) return {};
  const view = new DataView(bytes.buffer, bytes.byteOffset + tiffStart);
  const endian = view.getUint16(0, false);
  if (endian !== TIFF_LE && endian !== TIFF_BE) return {};
  const little = endian === TIFF_LE;
  if (view.getUint16(2, little) !== 0x002a) return {};
  const ifd0 = view.getUint32(4, little);
  const ifd0Tags = readIfd(view, ifd0, little);
  const exifIfdOffset = Number(ifd0Tags.get(TAG_EXIF_IFD) ?? 0);
  const exifTags =
    exifIfdOffset > 0 ? readIfd(view, exifIfdOffset, little) : new Map();
  const gpsIfdOffset = Number(ifd0Tags.get(TAG_GPS_IFD) ?? 0);
  const gpsTags =
    gpsIfdOffset > 0 ? readIfd(view, gpsIfdOffset, little) : new Map();
  return {
    takenAt: takenAtFromExif(
      stringTag(exifTags.get(TAG_DATETIME_ORIGINAL)) ??
        stringTag(exifTags.get(TAG_DATETIME_DIGITIZED)) ??
        stringTag(ifd0Tags.get(TAG_DATETIME)),
    ),
    gps: gpsFromTags(gpsTags),
  };
}

function readIfd(
  view: DataView,
  offset: number,
  little: boolean,
): Map<number, unknown> {
  const tags = new Map<number, unknown>();
  if (offset < 0 || offset + 2 > view.byteLength) return tags;
  const count = view.getUint16(offset, little);
  for (let index = 0; index < count; index += 1) {
    const entry = offset + 2 + index * 12;
    if (entry + 12 > view.byteLength) break;
    const tag = view.getUint16(entry, little);
    const type = view.getUint16(entry + 2, little);
    const length = view.getUint32(entry + 4, little);
    tags.set(tag, readTagValue(view, entry + 8, type, length, little));
  }
  return tags;
}

function readTagValue(
  view: DataView,
  valueOffset: number,
  type: number,
  count: number,
  little: boolean,
): unknown {
  const size = typeSize(type);
  if (size === 0 || count === 0) return undefined;
  const byteLength = size * count;
  const dataOffset =
    byteLength <= 4 ? valueOffset : view.getUint32(valueOffset, little);
  if (dataOffset < 0 || dataOffset + byteLength > view.byteLength) {
    return undefined;
  }
  if (type === TYPE_ASCII) {
    return asciiAt(view, dataOffset, count);
  }
  if (type === TYPE_SHORT && count === 1) {
    return view.getUint16(dataOffset, little);
  }
  if (type === TYPE_LONG && count === 1) {
    return view.getUint32(dataOffset, little);
  }
  if (type === TYPE_RATIONAL) {
    const values: number[] = [];
    for (let index = 0; index < count; index += 1) {
      const num = view.getUint32(dataOffset + index * 8, little);
      const den = view.getUint32(dataOffset + index * 8 + 4, little);
      values.push(den === 0 ? 0 : num / den);
    }
    return values;
  }
  if (byteLength <= 4 && type === TYPE_LONG) {
    return view.getUint32(valueOffset, little);
  }
  return undefined;
}

function typeSize(type: number): number {
  switch (type) {
    case 1:
    case TYPE_ASCII:
    case 7:
      return 1;
    case TYPE_SHORT:
      return 2;
    case TYPE_LONG:
    case 9:
      return 4;
    case TYPE_RATIONAL:
    case 10:
      return 8;
    default:
      return 0;
  }
}

function asciiAt(view: DataView, offset: number, count: number): string {
  const chars: number[] = [];
  for (let index = 0; index < count; index += 1) {
    const code = view.getUint8(offset + index);
    if (code === 0) break;
    chars.push(code);
  }
  return String.fromCharCode(...chars);
}

function stringTag(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

// The camera's clock time is kept as-is and any offset dropped, matching how takenAt is stored.
function takenAtFromExif(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const match =
    /^(\d{4})[:\-](\d{2})[:\-](\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(
      value,
    );
  if (!match) return undefined;
  const [, year, month, day, hour, minute, second] = match;
  const monthNo = Number(month);
  const dayNo = Number(day);
  if (monthNo < 1 || monthNo > 12 || dayNo < 1 || dayNo > 31) return undefined;
  const date = `${year}-${month}-${day}`;
  if (hour === undefined || minute === undefined) return date;
  if (Number(hour) > 23 || Number(minute) > 59) return date;
  return `${date}T${hour}:${minute}:${second ?? "00"}Z`;
}

function gpsFromTags(tags: Map<number, unknown>): ShotPhotoGps | undefined {
  const lat = dms(tags.get(TAG_GPS_LAT), stringTag(tags.get(TAG_GPS_LAT_REF)));
  const lon = dms(tags.get(TAG_GPS_LON), stringTag(tags.get(TAG_GPS_LON_REF)));
  if (lat === undefined || lon === undefined) return undefined;
  if (lat === 0 && lon === 0) return undefined;
  return { latitude: lat, longitude: lon };
}

function dms(values: unknown, ref: string | undefined): number | undefined {
  if (!Array.isArray(values) || values.length < 3) return undefined;
  const degrees = Number(values[0]);
  const minutes = Number(values[1]);
  const seconds = Number(values[2]);
  if (![degrees, minutes, seconds].every(Number.isFinite)) return undefined;
  const sign = ref === "S" || ref === "W" ? -1 : 1;
  return sign * (degrees + minutes / 60 + seconds / 3600);
}

function readXmp(bytes: Uint8Array): { takenAt?: string; place?: string } {
  const scanLength = Math.min(bytes.length, 512 * 1024);
  const xml = new TextDecoder("utf-8", { fatal: false }).decode(
    bytes.subarray(0, scanLength),
  );
  const city =
    xmpValue(xml, "photoshop:City") ?? xmpValue(xml, "Iptc4xmpCore:City");
  const location = xmpValue(xml, "Iptc4xmpCore:Location");
  const placeParts = [location, city].filter(
    (part, index, all): part is string =>
      Boolean(part) && all.indexOf(part) === index,
  );
  return {
    takenAt: takenAtFromExif(
      xmpValue(xml, "exif:DateTimeOriginal") ?? xmpValue(xml, "xmp:CreateDate"),
    ),
    place: placeParts.length > 0 ? placeParts.join(", ") : undefined,
  };
}

function xmpValue(xml: string, tag: string): string | undefined {
  const tagged = new RegExp(
    `<${escapeRegExp(tag)}[^>]*>([^<]+)</${escapeRegExp(tag)}>`,
    "i",
  ).exec(xml);
  if (tagged?.[1]?.trim()) return decodeXml(tagged[1].trim());
  const attr = new RegExp(`${escapeRegExp(tag)}="([^"]+)"`, "i").exec(xml);
  if (attr?.[1]?.trim()) return decodeXml(attr[1].trim());
  return undefined;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function decodeXml(value: string): string {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'");
}

function indexOfBytes(haystack: Uint8Array, needle: Uint8Array): number {
  if (needle.length === 0 || needle.length > haystack.length) return -1;
  outer: for (
    let index = 0;
    index <= haystack.length - needle.length;
    index += 1
  ) {
    for (let part = 0; part < needle.length; part += 1) {
      if (haystack[index + part] !== needle[part]) continue outer;
    }
    return index;
  }
  return -1;
}
