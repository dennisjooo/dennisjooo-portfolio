import { ALL_SECRETS } from "./unlock";

const GENERAL_HINTS = [
  "Open DevTools for a console surprise",
  "Secrets unlock when you trigger them",
  "Search keywords to reveal hidden commands",
];

export function getEasterEggHint(foundIds: string[]): string {
  const next = ALL_SECRETS.find((secret) => !foundIds.includes(secret.id));
  return next?.hint ?? "You found them all. Absolute legend.";
}

export function pickRotatingConsoleHint(): string {
  const version = process.env.NEXT_PUBLIC_BUILD_VERSION;
  const pool = [
    ...ALL_SECRETS.map((secret) => secret.hint),
    ...GENERAL_HINTS,
    ...(version ? [`Build: v${version}`] : []),
  ];
  return pool[Math.floor(Math.random() * pool.length)]!;
}
