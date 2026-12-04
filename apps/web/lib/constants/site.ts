export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://dennisjooo.vercel.app";

export const SITE_NAME = "Dennis Jonathan";
export const SITE_MARK = "DJ";
export const SITE_TITLE = "Dennis' Portfolio";
export const SITE_PORTFOLIO_NAME = `${SITE_NAME}'s Portfolio`;
export const SITE_LOCATION = "Jakarta, Indonesia";

export const SITE_TAGLINE = "AI/ML Engineer & Okay Human Being";

export const SITE_DESCRIPTION =
  "AI/ML Engineer building production AI at Sinar Mas Land: a WhatsApp AI chatbot handling about 10,000 conversations a month and document AI at 90%+ accuracy for 2,000+ requests a day. Mathematics by training, full-stack side projects by habit.";

export const DEFAULT_PROFILE_IMAGE = "/images/profile.webp";
export const PROFILE_IMAGE_FILENAME = "profile.webp";

export function getSiteHostname(): string {
  return new URL(SITE_URL).hostname;
}
