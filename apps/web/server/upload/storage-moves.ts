import { SHOT_KEY_PREFIX } from "@/schemas/upload";

export type StorageMove = { from: string; key: string; to: string };

const UNPREFIXED_SHOT_PATH =
  /^\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/(image|thumb)\.(jpg|jpeg|png|webp)$/i;

function move(url: URL, key: string, targetOrigin: string): StorageMove {
  return {
    from: url.toString(),
    key,
    // The query carries the thumbnail's frame size.
    to: `${targetOrigin}/${key}${url.search}`,
  };
}

/** Where a shot object stored at a bucket root belongs, or null if it needs no move. */
export function shotMove(
  value: string,
  targetOrigin: string,
): StorageMove | null {
  const url = URL.parse(value);
  const match = url && UNPREFIXED_SHOT_PATH.exec(url.pathname);
  if (!url || !match) return null;
  const [, groupId, role, extension] = match;
  return move(
    url,
    `${SHOT_KEY_PREFIX}${groupId}/${role}.${extension}`,
    targetOrigin,
  );
}

/** The profile photo used to sit at the root of the surviving bucket. */
export function profileMove(
  value: string,
  targetOrigin: string,
): StorageMove | null {
  const url = URL.parse(value);
  if (url?.origin !== targetOrigin || url.pathname !== "/profile.webp") {
    return null;
  }
  return move(url, "profile/profile.webp", targetOrigin);
}
