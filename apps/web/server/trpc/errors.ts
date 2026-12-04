import { TRPCError } from "@trpc/server";
import { z } from "zod";

export const APP_ERROR_CODES = [
  "validation_failed",
  "not_found",
  "unauthenticated",
  "forbidden",
  "conflict",
  "rate_limited",
  "overloaded",
  "internal_error",
] as const;
export type AppErrorCode = (typeof APP_ERROR_CODES)[number];

export type FieldIssue = { path: string; message: string };

export type ErrorEnvelope = {
  code: AppErrorCode;
  message: string;
  details?: { fields: FieldIssue[] };
};

// Safe English only. Never a Mongoose message, stack, path, or secret (spec 10.1).
const MESSAGES: Record<AppErrorCode, string> = {
  validation_failed: "Some fields are not valid. Fix them and try again.",
  not_found: "This shot is not available.",
  unauthenticated: "Sign in to continue.",
  forbidden: "This account is not allowed to do that.",
  conflict:
    "This shot changed since you opened it. Reload to get the latest version, then save again.",
  rate_limited: "Too many attempts. Wait a minute, then try again.",
  overloaded: "The upload service is busy. Try again in a moment.",
  internal_error: "Something went wrong on our side. Try again.",
};

const TRPC_CODE_FOR: Record<AppErrorCode, TRPCError["code"]> = {
  validation_failed: "BAD_REQUEST",
  not_found: "NOT_FOUND",
  unauthenticated: "UNAUTHORIZED",
  forbidden: "FORBIDDEN",
  conflict: "CONFLICT",
  rate_limited: "TOO_MANY_REQUESTS",
  overloaded: "SERVICE_UNAVAILABLE",
  internal_error: "INTERNAL_SERVER_ERROR",
};

function toAppCode(code: TRPCError["code"]): AppErrorCode {
  switch (code) {
    case "BAD_REQUEST":
    case "PARSE_ERROR":
    case "PAYLOAD_TOO_LARGE":
    case "UNSUPPORTED_MEDIA_TYPE":
    case "METHOD_NOT_SUPPORTED":
      return "validation_failed";
    case "NOT_FOUND":
      return "not_found";
    case "UNAUTHORIZED":
      return "unauthenticated";
    case "FORBIDDEN":
      return "forbidden";
    case "CONFLICT":
      return "conflict";
    case "TOO_MANY_REQUESTS":
      return "rate_limited";
    case "SERVICE_UNAVAILABLE":
      return "overloaded";
    default:
      return "internal_error";
  }
}

class AppErrorCause extends Error {
  constructor(readonly fields: FieldIssue[]) {
    super("app error details");
  }
}

export function errorMessage(code: AppErrorCode): string {
  return MESSAGES[code];
}

export function appError(code: AppErrorCode, fields?: FieldIssue[]): TRPCError {
  return new TRPCError({
    code: TRPC_CODE_FOR[code],
    message: MESSAGES[code],
    cause: fields ? new AppErrorCause(fields) : undefined,
  });
}

// Zod errors and tRPC's Standard Schema errors both carry `issues`; path segments may be
// plain keys or `{ key }` objects.
const IssuesSchema = z.object({
  issues: z.array(
    z.object({
      message: z.string(),
      path: z
        .array(
          z.union([
            z.string(),
            z.number(),
            z.object({ key: z.union([z.string(), z.number()]) }),
          ]),
        )
        .optional(),
    }),
  ),
});

function fieldIssuesFrom(cause: unknown): FieldIssue[] | undefined {
  if (cause instanceof AppErrorCause) return cause.fields;
  const parsed = IssuesSchema.safeParse(cause);
  if (!parsed.success) return undefined;
  return parsed.data.issues.map((issue) => ({
    path: (issue.path ?? [])
      .map((segment) => (typeof segment === "object" ? segment.key : segment))
      .join("."),
    message: issue.message,
  }));
}

export function toErrorEnvelope(error: TRPCError): ErrorEnvelope {
  const code = toAppCode(error.code);
  const fields =
    code === "validation_failed" ? fieldIssuesFrom(error.cause) : undefined;
  return {
    code,
    message: MESSAGES[code],
    ...(fields && fields.length > 0 && { details: { fields } }),
  };
}

export function isExpectedError(error: TRPCError): boolean {
  return toAppCode(error.code) !== "internal_error";
}
