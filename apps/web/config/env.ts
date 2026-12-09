import { z } from "zod";

const OriginSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/\/$/, ""))
  .refine((value) => {
    try {
      return new URL(value).origin === value;
    } catch {
      return false;
    }
  }, "must be an origin with no path, for example https://pub.example.com");

const EnvSchema = z.object({
  DATABASE_URL: z
    .string()
    .regex(
      /^postgres(ql)?:\/\/.+/,
      "must be a postgres:// or postgresql:// URI",
    ),
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string().min(1),
  CLERK_SECRET_KEY: z.string().min(1),
  R2_ACCOUNT_ID: z.string().min(1),
  R2_ACCESS_KEY_ID: z.string().min(1),
  R2_SECRET_ACCESS_KEY: z.string().min(1),
  R2_BUCKET: z.string().min(1),
  // lib/storage/urls.ts recognises stored media by the r2.dev host, so a custom
  // domain has to be added there too.
  R2_PUBLIC_ORIGIN: OriginSchema,
  NEXT_PUBLIC_SITE_URL: z.url().optional().or(z.literal("")),
  NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: z.string().optional(),
});

export type Env = z.infer<typeof EnvSchema>;

let cached: Env | undefined;

function invalidEnv(error: z.ZodError): Error {
  return new Error(
    `Invalid environment, see apps/web/.env.example:\n${z.prettifyError(error)}`,
  );
}

export function parseEnv(
  source: Record<string, string | undefined> = process.env,
): Env {
  const result = EnvSchema.safeParse(source);
  if (!result.success) throw invalidEnv(result.error);
  return result.data;
}

// Parsed lazily so `next build` does not need runtime secrets. `instrumentation.ts`
// calls this at server start, so a missing value still fails at boot.
export function getEnv(): Env {
  if (cached) return cached;
  cached = parseEnv();
  return cached;
}
