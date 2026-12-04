import { REQUEST_ID_MAX_LENGTH } from "@/config/limits";

export const REQUEST_ID_HEADER = "x-request-id";

const SAFE_REQUEST_ID = new RegExp(
  `^[A-Za-z0-9._-]{1,${REQUEST_ID_MAX_LENGTH}}$`,
);

// A caller-sent id is reused so logs line up across hops, but only if it is short and plain,
// so it cannot inject into log lines or headers.
export function resolveRequestId(headers: Pick<Headers, "get">): string {
  const incoming = headers.get(REQUEST_ID_HEADER);
  return incoming && SAFE_REQUEST_ID.test(incoming)
    ? incoming
    : crypto.randomUUID();
}
