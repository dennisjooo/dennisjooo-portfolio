import pino, { type Logger } from "pino";

export type { Logger };

// Redaction is a backstop. Call sites still never pass bodies, cookies, tokens, or notes.
export const logger: Logger = pino({
  base: { service: "web" },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: {
    paths: [
      "*.cookie",
      "*.authorization",
      "*.token",
      "*.notes",
      "headers.cookie",
      "headers.authorization",
    ],
    censor: "[redacted]",
  },
});
